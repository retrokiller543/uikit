import { expect, onTestFinished, test, vi } from 'vitest';
import type { Point } from '@tosic/uikit-core/attachments';
import { expectContract } from '../../test/contract.js';
import { centre, firePointer } from '../../test/sortable-fixtures.js';
import { addStyles } from '../../test/styles.js';
import {
	closingStyles,
	dragMarkup,
	fakeTimers,
	pass,
	renderToaster,
	rootElement,
	settle,
	stampEvents,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';

/** Presses a toast and moves by this much; `release` lets go there. */
function pull(title: string, by: Point, pointerId = 1) {
	const element = toastElement(title);
	const start = centre(element);
	const end = { x: start.x + by.x, y: start.y + by.y };

	firePointer(element, 'pointerdown', start, 'touch', pointerId);
	firePointer(element, 'pointermove', end, 'touch', pointerId);

	return {
		element,
		end,
		release: () => firePointer(element, 'pointerup', end, 'touch', pointerId)
	};
}

/** A whole swipe by this much that takes this many milliseconds. */
function swipe(title: string, by: Point, milliseconds = 1000): HTMLElement {
	stampEvents(1000);
	const { element, release } = pull(title, by);

	stampEvents(1000 + milliseconds);
	release();

	return element;
}

const offset = (element: HTMLElement) =>
	(['x', 'y'] as const).map((axis) =>
		parseFloat(element.style.getPropertyValue(`--ui-toast-swipe-${axis}`) || '0')
	);

const ways = {
	left: { x: -60, y: 5 },
	right: { x: 60, y: 5 },
	up: { x: 5, y: -60 },
	down: { x: 5, y: 60 }
};

test.each([
	['top-start', 'ltr', ['left', 'up']],
	['top-end', 'ltr', ['right', 'up']],
	['bottom-start', 'ltr', ['left', 'down']],
	['bottom-end', 'ltr', ['right', 'down']],
	['bottom-start', 'rtl', ['right', 'down']],
	['bottom-end', 'rtl', ['left', 'down']],
	['top-center', 'ltr', ['up']],
	['bottom-center', 'rtl', ['down']]
] as const)('a toast at %s (%s) is swiped away only to the %s', async (position, dir, allowed) => {
	document.documentElement.dir = dir;
	onTestFinished(() => document.documentElement.removeAttribute('dir'));
	addStyles(closingStyles);
	const ondismiss = vi.fn();
	const { store } = await renderToaster({ position });

	for (const [way, by] of Object.entries(ways)) {
		ondismiss.mockClear();
		store(way, { ondismiss });
		await settle();
		const element = swipe(way, by);
		await settle();

		if ((allowed as readonly string[]).includes(way)) {
			expect(ondismiss).toHaveBeenCalledExactlyOnceWith(
				expect.objectContaining({ reason: 'swipe' })
			);
			expect(element).toHaveAttribute('data-swipe-direction', way);
			expect(offset(element)).toEqual(by.x % 60 ? [0, by.y] : [by.x, 0]);
		} else {
			expect(ondismiss).not.toHaveBeenCalled();
			expect(offset(element)).toEqual([0, 0]);
		}
	}

	expectContract(rootElement(), 'toaster', { ignore: dragMarkup });
});

test('a toast is swiped toward the new edges after the position changes', async () => {
	const ondismiss = vi.fn();
	const { screen, store } = await renderToaster({ position: 'bottom-end', layout: 'stack' });

	for (const title of ['left', 'up']) store(title, { ondismiss });

	await settle();
	await screen.rerender({ toaster: store, position: 'top-start', layout: 'stack' });
	await settle();

	for (const way of ['right', 'down'] as const) {
		expect(offset(swipe('up', ways[way]))).toEqual([0, 0]);
		await settle();
	}

	expect(ondismiss).not.toHaveBeenCalled();

	for (const way of ['up', 'left'] as const) {
		expect(swipe(way, ways[way])).toHaveAttribute('data-swipe-direction', way);
		await settle();
	}

	expect(ondismiss.mock.calls.map(([event]) => [event.toast.title, event.reason])).toEqual([
		['up', 'swipe'],
		['left', 'swipe']
	]);
	expect(toastElements()).toHaveLength(0);
});

test.each([
	['far enough but slowly', 45, 5000, true],
	['not far enough and slowly', 44, 5000, false],
	['a little but fast', 20, 100, true],
	['a little at a walking pace', 20, 200, false]
])('a swipe that goes %s', async (_, x, milliseconds, dismisses) => {
	const { store } = await renderToaster();

	store('Saved');
	await settle();
	const element = swipe('Saved', { x, y: 0 }, milliseconds);
	await settle();

	expect(toastElements()).toEqual(dismisses ? [] : [element]);
	if (dismisses) return;

	expect(element).toHaveAttribute('data-state', 'open');
	expect(element).not.toHaveAttribute('data-swiping');
	expect(element).not.toHaveAttribute('data-swipe-direction');
	expect(offset(element)).toEqual([0, 0]);
});

test.each(['stack', 'list'] as const)(
	'in a %s, a toast follows the finger along the axis it started on, and not away from the edge',
	async (layout) => {
		const { store } = await renderToaster({ layout });

		store('Saved');
		await settle();
		const { left, top } = toastElement('Saved').getBoundingClientRect();
		const { element, end } = pull('Saved', { x: 20, y: 5 });
		const moveTo = (x: number, y: number) => {
			firePointer(element, 'pointermove', { x: end.x + x, y: end.y + y }, 'touch');

			const box = element.getBoundingClientRect();

			return [Math.round(box.left - left), Math.round(box.top - top)];
		};

		expect(element).toHaveAttribute('data-swiping');
		expect(moveTo(10, 50)).toEqual([30, 0]);
		expect(moveTo(-80, 0)).toEqual([0, 0]);
		expect(moveTo(0, 0)).toEqual([20, 0]);
	}
);

test('a swiped toast leaves with its own exit animation', async () => {
	addStyles(closingStyles);
	const { store } = await renderToaster();

	store('Saved');
	await settle();
	const element = swipe('Saved', ways.right);
	await settle();

	expect(element).toHaveAttribute('data-state', 'closing');
	expect(element).not.toHaveAttribute('data-swiping');
	expect(element.inert).toBe(true);
	element.getAnimations()[0].finish();
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test('dismissible false cannot be swiped, and turning it off gives up a swipe', async () => {
	const { store } = await renderToaster();

	store('Fixed', { id: 'a', dismissible: false });
	await settle();
	const element = swipe('Fixed', ways.right);
	expect(element).not.toHaveAttribute('data-ui-draggable');
	expect(element.style.touchAction).toBe('');

	store.update('a', { dismissible: true });
	await settle();
	const { release } = pull('Fixed', ways.right);
	expect(offset(element)).toEqual([60, 0]);
	store.update('a', { dismissible: false });
	await settle();
	expect(offset(element)).toEqual([0, 0]);
	release();
	await settle();

	expect(toastElements()).toEqual([element]);
	expect(element).toHaveAttribute('data-state', 'open');
});

test('a cancelled pointer springs back, and the toast can be swiped again', async () => {
	const { store } = await renderToaster();

	store('Saved');
	await settle();
	const { element, end } = pull('Saved', ways.right);
	firePointer(element, 'pointercancel', end, 'touch');
	await settle();

	expect(offset(element)).toEqual([0, 0]);
	expect(element).not.toHaveAttribute('data-swiping');
	expect(element).toHaveAttribute('data-state', 'open');

	swipe('Saved', ways.right);
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test('a second pointer neither moves, ends nor restarts a swipe', async () => {
	const { store } = await renderToaster();

	store('Saved');
	await settle();
	const { element, release } = pull('Saved', ways.right);
	pull('Saved', { x: 10, y: 0 }, 2).release();
	await settle();

	expect(offset(element)).toEqual([60, 0]);
	expect(element).toHaveAttribute('data-state', 'open');
	release();
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test('an update during a swipe leaves the swipe alone', async () => {
	const ondismiss = vi.fn();
	const { store } = await renderToaster();

	store('Saving', { id: 'a', ondismiss });
	await settle();
	const { element, release } = pull('Saving', ways.right);
	store.update('a', { title: 'Saved', description: 'All of it' });
	await settle();

	expect(toastElement('Saved')).toBe(element);
	expect(offset(element)).toEqual([60, 0]);
	release();

	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'swipe' }));
});

test('a toast closed by code during a swipe closes once, with that reason', async () => {
	addStyles(closingStyles);
	const ondismiss = vi.fn();
	const { store } = await renderToaster();

	store('Saved', { id: 'a', ondismiss });
	await settle();
	const { element, release } = pull('Saved', ways.right);
	store.dismiss('a');
	await settle();
	release();
	await settle();

	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'api' }));
	expect(element).not.toHaveAttribute('data-swiping');
	expect(element).not.toHaveAttribute('data-swipe-direction');
});

test('a swipe holds every timer and spreads the pile until it ends', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ duration: 1000 });

	store('One');
	store('Two');
	await settle();
	await pass(400);
	const { release } = pull('Two', { x: 10, y: 0 });
	await pass(5000);
	expect(toastElements()).toHaveLength(2);
	expect(rootElement()).toHaveAttribute('data-expanded');

	stampEvents(1e9);
	release();
	await settle();
	expect(rootElement()).not.toHaveAttribute('data-expanded');
	await pass(599);
	expect(toastElements()).toHaveLength(2);
	await pass(1);

	expect(toastElements()).toHaveLength(0);
});

test.each(['lets go', 'is cancelled', 'loses its toast'])(
	'a swipe goes on holding the timers when the second of two fingers %s',
	async (how) => {
		await fakeTimers();
		const { store } = await renderToaster({ duration: 1000 });

		for (const title of ['One', 'Two', 'Three']) store(title, { id: title });

		await settle();
		const first = pull('One', { x: -60, y: 0 }, 1);
		const second = pull('Two', { x: -60, y: 0 }, 2);
		if (how === 'lets go') second.release();
		else if (how === 'is cancelled')
			firePointer(second.element, 'pointercancel', second.end, 'touch', 2);
		else store.dismiss('Two');

		await pass(5000);
		expect(first.element).toHaveAttribute('data-swiping');
		expect(first.element).toHaveAttribute('data-state', 'open');
		expect(rootElement()).toHaveAttribute('data-expanded');

		store.dismiss('One');
		await settle();
		expect(rootElement()).not.toHaveAttribute('data-expanded');
		await pass(1000);

		expect(toastElements()).toHaveLength(0);
	}
);
