// Shared by the Toaster tests; excluded from the package.
import { flushSync, type ComponentProps } from 'svelte';
import { onTestFinished, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import ToasterTestHost from '../components/toast/ToasterTestHost.svelte';
import { createToaster } from '../components/toast/store.svelte.js';
import type { ToasterStore } from '../components/toast/types.js';

/** The props of the test host. */
export type HostProps = ComponentProps<typeof ToasterTestHost>;

/** A closing animation long enough to still run when a test looks; for `addStyles`. */
export const closingStyles =
	'@keyframes t-out { to { opacity: 0 } } [data-ui-toast][data-state=closing] { animation: t-out 60s }';

/** What core's drag attachment adds to a toast; not part of its contract. */
export const dragMarkup = ['data-ui-draggable', 'data-ui-dragging', 'data-ui-drag-source-active'];

/** Takes `Element.moveBefore` away until the test ends, like a browser without it. */
export function withoutMoveBefore(): void {
	const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'moveBefore')!;

	Reflect.deleteProperty(Element.prototype, 'moveBefore');
	onTestFinished(() => void Object.defineProperty(Element.prototype, 'moveBefore', descriptor));
}

/** Sets the document's text direction until the test ends. */
export function setDirection(dir: 'ltr' | 'rtl'): void {
	document.documentElement.dir = dir;
	onTestFinished(() => document.documentElement.removeAttribute('dir'));
}

/** Renders the host with a store of its own. */
export async function renderToaster(props: HostProps = {}) {
	const store: ToasterStore = props.toaster ?? createToaster();
	const screen = await render(ToasterTestHost, { ...props, toaster: store });

	return { screen, store };
}

/** The Toaster's root. */
export const rootElement = () => document.querySelector<HTMLElement>('[data-ui-toaster]')!;

/** Every toast element, hidden and closing ones included, oldest first. */
export const toastElements = () => [...document.querySelectorAll<HTMLElement>('[data-ui-toast]')];

/** The toast element that contains this text. */
export const toastElement = (text: string) =>
	toastElements().find((element) => element.textContent?.includes(text))!;

/** The close button of the toast that contains this text. */
export const closeButton = (text: string) =>
	toastElement(text).querySelector<HTMLElement>('[data-ui-toast-close]')!;

/** The host's input outside the toasts. */
export const pageField = (screen: Pick<RenderResult<any>, 'getByLabelText'>) =>
	screen.getByLabelText('Page field').element() as HTMLElement;

/** Waits until state is in the DOM, mutation observers have run and a closed toast has left. */
export async function settle(): Promise<void> {
	for (let turn = 0; turn < 3; turn++) {
		flushSync();
		await new Promise((resolve) => requestAnimationFrame(resolve));
	}
}

/**
 * Fakes the timers of toasts until the test ends, with the pointer away from them; frames and
 * promises stay real. Vitest moves this clock on while a `userEvent` runs, so a test that uses one
 * needs durations far longer than that takes.
 */
export async function fakeTimers(): Promise<void> {
	await userEvent.hover(document.documentElement, { position: { x: 1, y: 1 } });
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'] });
	onTestFinished(() => void vi.useRealTimers());
}

/** Sets the time that events are stamped with, until the test ends. */
export function stampEvents(at: number): void {
	vi.spyOn(Event.prototype, 'timeStamp', 'get').mockReturnValue(at);
	onTestFinished(() => void vi.restoreAllMocks());
}

/** Applies what is pending, moves the faked time on and waits for what that closed to leave. */
export async function pass(milliseconds: number): Promise<void> {
	flushSync();
	vi.advanceTimersByTime(milliseconds);
	await settle();
}

/**
 * Keeps a `focusout` without a new target from its listeners until the test ends, like a browser
 * that sends none when the focused element is removed or becomes inert.
 */
export function swallowFocusout(): void {
	const swallow = (event: FocusEvent) => {
		if (!event.relatedTarget) event.stopImmediatePropagation();
	};

	window.addEventListener('focusout', swallow, true);
	onTestFinished(() => window.removeEventListener('focusout', swallow, true));
}

/** Records every text written to the live regions, as `politeness: text`. */
export function recordAnnouncements(): string[] {
	const texts: string[] = [];
	const observer = new MutationObserver((records) => {
		for (const { target, addedNodes } of records) {
			const region = (target as Element).closest?.('[data-ui-toaster-announcer]');

			for (const node of region ? addedNodes : [])
				texts.push(`${region!.getAttribute('aria-live')}: ${node.textContent}`);
		}
	});

	observer.observe(document.body, { childList: true, subtree: true });
	onTestFinished(() => observer.disconnect());

	return texts;
}
