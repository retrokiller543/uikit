import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { Toast } from './types.js';

/** What the user does with the toasts of one Toaster: where pointer and focus are, and the page's visibility. */
export type ToastInteraction = {
	/** Whether the timers are held: a shown toast is hovered or has focus, or the page is hidden. */
	readonly held: boolean;
	/** Goes on the Toaster's root, and follows focus and the page's visibility. */
	root: Attachment<HTMLElement>;
	/** Goes on the element of the toast with this key, and follows the pointer. */
	item(key: number): Attachment<HTMLElement>;
	/** Focuses the newest shown toast. Returns false when there is none. */
	focusNewest(): boolean;
};

/**
 * Follows pointer and focus for the toasts `shown` returns, oldest first. Both are tied to a toast
 * rather than to the list, because a toast that closes under the pointer or with focus sends no
 * reliable leave event. Focus in a toast that is no longer shown goes to the next one, else
 * to where it was before it entered the toasts. When the focused element is removed from a toast that
 * is still shown, its toast gets the focus, unless something else has it: browsers differ in whether
 * they send `focusout` for that, so both ways are followed. Chromium sends it just before the removal,
 * so whether the element is gone is checked in a microtask, queued before `forgetFocus` writes state
 * and Svelte queues its own. Call it while a component initialises.
 */
export function createInteraction(shown: () => readonly Toast[]): ToastInteraction {
	const elements = new Map<number, HTMLElement>();
	let hovered = $state<number>();
	let focused = $state<number>();
	let focusHolds = $state(true);
	let pageHidden = $state(false);
	let returnTo: HTMLElement | undefined;
	let handedTo: HTMLElement | undefined;

	const isShown = (key: number) => shown().some((toast) => toast.key === key);
	const held = $derived(
		pageHidden || hovered !== undefined || (focusHolds && focused !== undefined)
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

	/**
	 * Moves focus out of a toast that is no longer shown. After a mouse click the new focus is not
	 * visible, and does not hold the timers: the user is not there.
	 */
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

	function regainFocus(key: number, back: HTMLElement | undefined): void {
		const element = isShown(key) ? elements.get(key) : undefined;

		if (!element || element.ownerDocument.activeElement !== element.ownerDocument.body) return;

		passFocus(element);
		if (focused === key) returnTo = back;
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

		/** Without a new target, focus is still here when only the window lost it. */
		const leave = ({ target, relatedTarget }: FocusEvent) => {
			const next = (relatedTarget ?? ownerDocument.activeElement) as Node | null;

			if (element.contains(next)) return;

			const key = focused;
			const back = returnTo;

			queueMicrotask(() => {
				if (key !== undefined && !element.contains(target as Node)) regainFocus(key, back);
			});
			forgetFocus();
		};

		const followRemoval = new MutationObserver(() => {
			const key = focused;
			const back = returnTo;

			if (key === undefined || element.contains(ownerDocument.activeElement)) return;

			forgetFocus();
			regainFocus(key, back);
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
		get held() {
			return held;
		},
		root,
		item,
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
