import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { Toast } from './types.js';

/** What the user does with the toasts of one Toaster: where pointer and focus are, and the page's visibility. */
export type ToastInteraction = {
	/** Whether the user is at the toasts: one is hovered, swiped or has focus. */
	readonly active: boolean;
	/** Whether the timers are held: the user is at the toasts, or the page is hidden. */
	readonly held: boolean;
	/** Goes on the Toaster's root, and follows focus and the page's visibility. */
	root: Attachment<HTMLElement>;
	/** Goes on the element of the toast with this key, and follows the pointer. */
	item(key: number): Attachment<HTMLElement>;
	/** Tells that a swipe of a toast started or ended. */
	swipe(swiping: boolean): void;
	/** Focuses the newest shown toast. Returns false when there is none. */
	focusNewest(): boolean;
};

/**
 * Follows pointer and focus for the toasts `shown` returns, oldest first. Call it while a component
 * initialises. Both are tied to a toast rather than to the list, because a toast that closes under the
 * pointer or with focus sends no reliable leave event.
 *
 * Focus in a toast that is no longer shown goes to the next one, else to where it was before it
 * entered the toasts. After a mouse click the new focus is not visible, and does not hold the timers:
 * the user is not there. Focus that came with the press of a swipe does not hold them either.
 *
 * A `focusout` without a new target also comes when only the window lost focus, which is then still
 * here. When the focused element is removed from a toast that is still shown, the toast itself gets
 * the focus, unless something else has it. When the toast closes at the same time, its focus goes on
 * as for any other close. Browsers differ in whether they send `focusout` for that, so
 * a mutation observer follows it too. Chromium sends it just before the removal, so a microtask checks
 * whether the element is gone; it is queued before `forgetFocus` writes state and Svelte queues its own.
 */
export function createInteraction(shown: () => readonly Toast[]): ToastInteraction {
	const elements = new Map<number, HTMLElement>();
	let hovered = $state<number>();
	let focused = $state<number>();
	let focusHolds = $state(true);
	let swiping = $state(false);
	let pageHidden = $state(false);
	let returnTo: HTMLElement | undefined;
	let handedTo: HTMLElement | undefined;

	const isShown = (key: number) => shown().some((toast) => toast.key === key);
	const active = $derived(
		swiping || hovered !== undefined || (focusHolds && focused !== undefined)
	);

	function keyOf(target: EventTarget | null): number | undefined {
		for (const [key, element] of elements) if (element.contains(target as Node)) return key;

		return undefined;
	}

	function forgetFocus(): void {
		focused = undefined;
		returnTo = undefined;
		handedTo = undefined;
	}

	function passFocus(element: HTMLElement): void {
		handedTo = element;
		element.focus({ preventScroll: true });

		if (element.matches(':focus-visible')) focusHolds = true;
	}

	function handOver(key: number): void {
		const toasts = shown();
		const next = toasts.find((toast) => toast.key > key) ?? toasts.at(-1);
		const element = next && elements.get(next.key);
		const back = returnTo;

		if (element) {
			passFocus(element);

			return;
		}

		forgetFocus();
		back?.focus({ preventScroll: true });
	}

	function regainFocus(
		{ activeElement, body }: Document,
		key: number,
		back: HTMLElement | undefined
	): void {
		const element = elements.get(key);

		if (activeElement !== body) return;

		returnTo = back;

		if (element && isShown(key)) passFocus(element);
		else handOver(key);
	}

	function root(element: HTMLElement): () => void {
		const { ownerDocument } = element;
		const listeners = new AbortController();
		const { signal } = listeners;
		const followPage = () => (pageHidden = ownerDocument.hidden);

		const enter = ({ target, relatedTarget }: FocusEvent) => {
			if (relatedTarget instanceof HTMLElement && !element.contains(relatedTarget)) {
				returnTo = relatedTarget;
			}

			focused = keyOf(target);
			focusHolds = target !== handedTo;
			if (focusHolds) handedTo = undefined;
		};

		const leave = ({ target, relatedTarget }: FocusEvent) => {
			const next = (relatedTarget ?? ownerDocument.activeElement) as Node | null;

			if (element.contains(next)) return;

			const key = focused;
			const back = returnTo;

			queueMicrotask(() => {
				if (key !== undefined && !element.contains(target as Node))
					regainFocus(ownerDocument, key, back);
			});
			forgetFocus();
		};

		const followRemoval = new MutationObserver(() => {
			const key = focused;
			const back = returnTo;

			if (key === undefined || element.contains(ownerDocument.activeElement)) return;

			forgetFocus();
			regainFocus(ownerDocument, key, back);
		});

		followPage();
		ownerDocument.addEventListener('visibilitychange', followPage, { signal });
		element.addEventListener('focusin', enter, { signal });
		element.addEventListener('focusout', leave, { signal });
		followRemoval.observe(element, { childList: true, subtree: true });

		return () => {
			listeners.abort();
			followRemoval.disconnect();
		};
	}

	function item(key: number): Attachment<HTMLElement> {
		return (element) => {
			const listeners = new AbortController();
			const { signal } = listeners;

			elements.set(key, element);
			element.addEventListener('pointerenter', () => (hovered = key), { signal });
			element.addEventListener(
				'pointerleave',
				() => {
					if (hovered === key) hovered = undefined;
				},
				{ signal }
			);

			return () => {
				listeners.abort();
				elements.delete(key);
			};
		};
	}

	$effect(() => {
		if (hovered !== undefined && !isShown(hovered)) hovered = undefined;

		const key = focused;

		if (key !== undefined && !isShown(key)) untrack(() => handOver(key));
	});

	return {
		get active() {
			return active;
		},
		get held() {
			return pageHidden || active;
		},
		root,
		item,
		swipe(now) {
			swiping = now;

			if (now && !document.activeElement?.matches(':focus-visible')) focusHolds = false;
		},
		focusNewest() {
			const newest = shown().at(-1);
			const element = newest && elements.get(newest.key);

			handedTo = undefined;
			element?.focus({ preventScroll: true });
			focusHolds = true;

			return element !== undefined;
		}
	};
}
