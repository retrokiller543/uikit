// What stays hovered when the toast under the browser's own mouse or finger closes.
import { expect, onTestFinished, test, vi } from 'vitest';
import type { Point } from '@tosic/uikit-core/attachments';
import { mouse, mouseClick, mouseSwipe, touch } from '../../test/real-pointer.js';
import { blank, renderRoomy, right } from '../../test/roomy-toaster.js';
import { centre } from '../../test/sortable-fixtures.js';
import { addStyles } from '../../test/styles.js';
import {
	closeButton,
	fakeTimers,
	pass,
	rootElement,
	settle,
	toastElement,
	toastElements,
	type HostProps
} from '../../test/toaster-fixtures.js';
import type { ToasterStore } from './types.js';

/** A theme whose toasts take a while to leave, and longer to close up. */
const motion = `@keyframes t-out { to { opacity: 0 } }
	[data-ui-toast][data-state=closing] { animation: t-out 80ms }
	[data-ui-toast] { transition: translate 160ms linear }`;

/** Opens the toasts One, Two and Three. */
function openThree(store: ToasterStore): void {
	for (const title of ['One', 'Two', 'Three']) store(title);
}

/** Opens three toasts whose timers run for a second, with the mouse on the one with this title. */
async function renderHovered(title: string, props: HostProps = {}) {
	await fakeTimers();
	const rendered = await renderRoomy({ duration: 1000, ...props });

	openThree(rendered.store);

	await settle();
	await mouse('Moved', blank('Three'));
	await animationsEnd();
	await mouse('Moved', blank(title));
	await settle();

	return rendered;
}

/**
 * Keeps the browser from telling that the mouse entered or left a toast, until the test ends, like
 * one that does not tell when a toast moved under a mouse that stands still.
 */
function swallowHover(): void {
	const listeners = new AbortController();
	const swallow = (event: Event) => event.stopImmediatePropagation();

	for (const type of ['pointerenter', 'pointerleave'])
		window.addEventListener(type, swallow, { capture: true, signal: listeners.signal });

	onTestFinished(() => listeners.abort());
}

/** Waits until every toast has left or taken its place, and the Toaster has seen that. */
async function animationsEnd(): Promise<void> {
	await settle();

	while (document.getAnimations().length > 0) {
		await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
		await settle();
	}
}

const titles = () =>
	toastElements().map((element) => element.textContent!.match(/One|Two|Three/)![0]);
const spread = () => rootElement().hasAttribute('data-expanded');

test.each([
	['stack', false],
	['stack', true],
	['list', false],
	['list', true]
] as const)(
	'in a %s, toasts can be closed one after another without moving the mouse (animated: %s)',
	async (layout, animated) => {
		if (animated) addStyles(motion);

		await renderHovered('Three', { layout });
		swallowHover();
		const at = centre(closeButton('Three'));

		for (const left of [['One', 'Two'], ['One'], []]) {
			expect(spread()).toBe(layout === 'stack');
			await mouseClick(at);
			if (animated) await pass(5000);

			await animationsEnd();
			await pass(left.length > 0 ? 5000 : 0);
			expect(titles()).toEqual(left);
		}

		expect(spread()).toBe(false);
	}
);

test('the pile stays spread while the toasts move, also when the mouse moves a little', async () => {
	addStyles(motion);
	await renderHovered('Two');
	const at = centre(closeButton('Two'));

	await mouseClick(at);
	await settle();
	await mouse('Moved', right(at, 1));
	await settle();
	expect(toastElement('One').getAnimations()).toHaveLength(1);
	expect(spread()).toBe(true);
	await animationsEnd();

	expect(spread()).toBe(true);
	expect(toastElement('One').contains(document.elementFromPoint(at.x, at.y))).toBe(true);
});

test.each(['stack', 'list'] as const)(
	'in a %s, the timers go on when no toast takes the place at a mouse that stands still',
	async (layout) => {
		await renderHovered('One', { layout });

		await mouseClick(centre(closeButton('One')));
		await animationsEnd();
		expect(spread()).toBe(false);
		await pass(1000);

		expect(titles()).toEqual([]);
	}
);

test.each<[string, (at: Point) => Promise<unknown>]>([
	['moves away while the toasts move', () => mouse('Moved', { x: 1, y: 1 })],
	[
		'leaves the window meanwhile',
		async () =>
			document.documentElement.dispatchEvent(
				new PointerEvent('pointerleave', { pointerType: 'mouse' })
			)
	]
])('the pile folds when the mouse %s', async (_, leave) => {
	addStyles(motion);
	await renderHovered('Three');
	const at = centre(closeButton('Three'));

	await mouseClick(at);
	await settle();
	expect(spread()).toBe(true);
	await leave(at);
	await animationsEnd();
	expect(spread()).toBe(false);
	await pass(1000);
	await animationsEnd();

	expect(titles()).toEqual([]);
});

test('the pile folds when the mouse leaves the toast that moved under it', async () => {
	await renderHovered('Three');

	await mouseClick(centre(closeButton('Three')));
	await animationsEnd();
	expect(spread()).toBe(true);
	swallowHover();
	await mouse('Moved', { x: 1, y: 1 });
	await settle();

	expect(spread()).toBe(false);
});

test('the pile stays spread after a toast is swiped away with the mouse', async () => {
	await renderHovered('Three');
	const from = blank('Three');

	await mouseSwipe(from, right(from, 60));
	await animationsEnd();

	expect(titles()).toEqual(['One', 'Two']);
	expect(spread()).toBe(true);
});

test('a toast closed by code while the others still move does not fold the pile', async () => {
	addStyles(motion);
	const { store } = await renderHovered('Three');
	const at = centre(closeButton('Three'));
	const folded = vi.fn();
	const changes = new MutationObserver(folded);

	swallowHover();
	await mouseClick(at);
	await settle();
	expect(toastElement('One').getAnimations()).toHaveLength(1);

	changes.observe(rootElement(), { attributeFilter: ['data-expanded'] });
	store.dismiss(store.toasts.find((toast) => toast.title === 'Two')!.id);
	await animationsEnd();

	expect(titles()).toEqual(['One']);
	expect(spread()).toBe(true);
	expect(folded).not.toHaveBeenCalled();
	changes.disconnect();
});

test('a toast that appeared under a mouse that stands still counts as well', async () => {
	const { screen, store } = await renderHovered('Three');
	const at = centre(closeButton('Three'));

	await mouse('Moved', at);
	await screen.unmount();
	store.dismiss();
	await renderRoomy({ toaster: store, duration: 1000 });
	openThree(store);

	await animationsEnd();
	expect(spread()).toBe(true);
	swallowHover();
	await mouse('Pressed', at);
	await mouse('Released', at);
	await animationsEnd();

	expect(titles()).toEqual(['One', 'Two']);
	expect(spread()).toBe(true);
});

test.each(['tapped', 'swiped'])(
	'on touch nothing stays hovered when a toast is %s away',
	async (how) => {
		await fakeTimers();
		const { store } = await renderRoomy({ duration: 1000 });

		openThree(store);

		await settle();
		const from = how === 'tapped' ? centre(closeButton('Three')) : blank('Three');
		const to = how === 'tapped' ? from : right(from, 60);
		await touch('Start', from);
		if (how === 'swiped') await touch('Move', to);

		await touch('End', to);
		await animationsEnd();
		expect(titles()).toEqual(['One', 'Two']);
		expect(spread()).toBe(false);
		await pass(1000);

		expect(titles()).toEqual([]);
	}
);

/** Keeps the focus that a tap gives from this toast, since that holds the timers too. */
const withoutFocus = (title: string) =>
	toastElement(title).addEventListener('mousedown', (event) => event.preventDefault());

/** The protocol behind `touch` cannot lift one of two fingers, so a second one is only faked. */
test('a finger holds the timers until it lifts, also when a second one came and went', async () => {
	await fakeTimers();
	const { store } = await renderRoomy({ duration: 1000, layout: 'list' });

	for (const title of ['One', 'Two']) store(title);

	await settle();
	withoutFocus('One');
	await touch('Start', blank('One'));

	for (const type of ['pointerenter', 'pointerleave'])
		toastElement('Two').dispatchEvent(
			new PointerEvent(type, { pointerId: 99, pointerType: 'touch' })
		);

	await pass(5000);
	expect(titles()).toEqual(['One', 'Two']);

	await touch('End', blank('One'));
	await pass(1000);
	expect(titles()).toEqual([]);
});

test('a tap does not end the hover of a mouse that rests on another toast', async () => {
	await renderHovered('One', { layout: 'list' });
	const at = blank('Two');

	withoutFocus('Two');
	await touch('Start', at);
	await touch('End', at);
	await pass(5000);

	expect(titles()).toEqual(['One', 'Two', 'Three']);
});

test('a swipe of one toast leaves the hold of the focus in another', async () => {
	await renderHovered('One', { layout: 'list' });
	const from = blank('Two');

	await mouseClick(blank('One'));
	await mouse('Moved', { x: 1, y: 1 });
	expect(document.activeElement).toBe(toastElement('One'));
	await touch('Start', from);
	await touch('Move', right(from, -60));
	await touch('End', from);
	await pass(5000);

	expect(document.activeElement).toBe(toastElement('One'));
	expect(titles()).toEqual(['One', 'Two', 'Three']);
});
