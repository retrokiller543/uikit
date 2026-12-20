// Swipes and presses by the browser's own mouse and touch screen, for what synthetic events do not do.
import { createRawSnippet } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import type { Point } from '@tosic/uikit-core/attachments';
import { press } from '../../test/press.js';
import { mouse, touch } from '../../test/real-pointer.js';
import { centre } from '../../test/sortable-fixtures.js';
import { addStyles } from '../../test/styles.js';
import {
	closingStyles,
	fakeTimers,
	pageField,
	pass,
	renderToaster,
	rootElement,
	settle,
	toastElement,
	toastElements,
	withoutMoveBefore,
	type HostProps
} from '../../test/toaster-fixtures.js';

/** A toaster whose toasts have room around their text. */
async function renderRoomy(props: HostProps = {}) {
	addStyles('[data-ui-toast] { width: 300px; height: 60px; padding: 20px }');

	return renderToaster(props);
}

/** A place in the padding of the toast with this text. */
function blank(title: string): Point {
	const { left, top } = toastElement(title).getBoundingClientRect();

	return { x: left + 150, y: top + 8 };
}

const right = ({ x, y }: Point, by: number): Point => ({ x: x + by, y });

/** Presses the mouse and drags it there in small steps, without letting go. */
async function drag(from: Point, to: Point): Promise<void> {
	await mouse('Moved', from);
	await mouse('Pressed', from);

	for (let step = 1; step <= 8; step++)
		await mouse('Dragged', {
			x: from.x + ((to.x - from.x) * step) / 8,
			y: from.y + ((to.y - from.y) * step) / 8
		});
}

async function click(at: Point): Promise<void> {
	await drag(at, at);
	await mouse('Released', at);
}

/** Records the clicks that reach the document, until the test ends. */
function recordClicks() {
	const onclick = vi.fn();

	document.addEventListener('click', onclick);
	onTestFinished(() => document.removeEventListener('click', onclick));

	return onclick;
}

test('a finger and a mouse swipe a toast away', async () => {
	const ondismiss = vi.fn();
	const { store } = await renderRoomy();

	store('One', { ondismiss });
	await settle();
	let from = blank('One');
	await touch('Start', from);
	await touch('Move', right(from, 30));
	await touch('Move', right(from, 80));
	await touch('End', right(from, 80));
	await settle();

	store('Two', { ondismiss });
	await settle();
	const text = toastElement('Two').querySelector('[data-ui-toast-title]')!;
	from = { x: text.getBoundingClientRect().left - 10, y: centre(text).y };
	await drag(from, right(from, 80));
	expect(String(getSelection())).toBe('');
	await mouse('Released', right(from, 80));
	await settle();

	expect(ondismiss.mock.calls.map(([event]) => event.reason)).toEqual(['swipe', 'swipe']);
});

test.each(['swiped away', 'swiped back', 'closed by code'])(
	'a drag does not click when the toast is %s',
	async (how) => {
		addStyles(closingStyles);
		const { screen, store } = await renderRoomy();

		store('Saved');
		await settle();
		const onclick = recordClicks();
		const from = blank('Saved');
		await drag(from, right(from, 60));
		const end = right(from, how === 'swiped back' ? 1 : 60);
		await mouse('Dragged', end);
		if (how === 'closed by code') store.dismiss();

		await settle();
		await mouse('Released', end);
		await settle();

		expect(onclick).not.toHaveBeenCalled();
		expect(toastElement('Saved').dataset.state).toBe(how === 'swiped back' ? 'open' : 'closing');

		await new Promise((resolve) => setTimeout(resolve));
		await click(centre(pageField(screen)));
		expect(onclick).toHaveBeenCalledOnce();
	}
);

test('a mouse drag over text selects it and leaves the toast', async () => {
	const { store } = await renderRoomy();

	store('Saved with a long title');
	await settle();
	const range = document.createRange();
	range.selectNodeContents(toastElement('Saved').querySelector('[data-ui-toast-title]')!);
	const { left, right: end, top, height } = range.getBoundingClientRect();
	const y = top + height / 2;
	await drag({ x: left + 1, y }, { x: end - 1, y });

	expect(String(getSelection())).toBe('Saved with a long title');
	expect(toastElement('Saved')).not.toHaveAttribute('data-swiping');
	await mouse('Released', { x: end - 1, y });
	getSelection()!.removeAllRanges();

	expect(toastElement('Saved')).toHaveAttribute('data-state', 'open');
});

test('a swipe over text selects none of it', async () => {
	const { store } = await renderRoomy({ position: 'bottom-start' });

	store('Saved with a long title');
	await settle();
	const text = toastElement('Saved').querySelector('[data-ui-toast-title]')!;
	const from = { x: text.getBoundingClientRect().left - 10, y: centre(text).y };
	await drag(from, right(from, 120));

	expect(toastElement('Saved')).toHaveAttribute('data-swiping');
	expect(String(getSelection())).toBe('');
	await mouse('Released', right(from, 120));
});

test('controls in a toast take their clicks, and a drag from one does not swipe', async () => {
	const { store } = await renderRoomy();
	const opened = vi.fn((event: Event) => event.preventDefault());
	const content = createRawSnippet(() => ({
		render: () =>
			'<div><label style="padding: 10px"><input type="checkbox" />Never again</label> <a href="#x">Open</a></div>',
		setup: (element) => element.querySelector('a')!.addEventListener('click', opened)
	}));

	store.custom(content, { title: 'Custom' });
	await settle();
	const [toast] = toastElements();
	const label = toast.querySelector('label')!;
	const beside = { x: label.getBoundingClientRect().right - 4, y: centre(label).y };

	await click(beside);
	expect(toast.querySelector('input')!.checked).toBe(true);
	await click(centre(toast.querySelector('a')!));
	expect(opened).toHaveBeenCalledOnce();

	for (const control of [label, toast.querySelector('input')!, toast.querySelector('button')!]) {
		const from = centre(control);

		await drag(from, right(from, 80));
		expect(toast).not.toHaveAttribute('data-swiping');
		await mouse('Released', right(from, 80));
	}

	await settle();
	expect(toast).toHaveAttribute('data-state', 'open');
});

test('timers go on after a mouse swipe springs back and the pointer leaves', async () => {
	await fakeTimers();
	const { store } = await renderRoomy({ duration: 60_000 });

	store('Saved');
	await settle();
	const from = blank('Saved');
	await drag(from, right(from, 60));
	await pass(200_000);
	expect(toastElements()).toHaveLength(1);

	await mouse('Dragged', from);
	await mouse('Released', from);
	await mouse('Moved', { x: 1, y: 1 });
	await settle();
	expect(document.activeElement).toBe(toastElement('Saved'));
	await pass(60_000);

	expect(toastElements()).toHaveLength(0);
});

test.each([true, false])(
	'a dialog that opens during a swipe leaves a toast that can be swiped (moveBefore: %s)',
	async (supported) => {
		if (!supported) withoutMoveBefore();

		const ondismiss = vi.fn();
		const { screen, store } = await renderRoomy();

		store('Saved', { ondismiss });
		await settle();
		const from = blank('Saved');
		await drag(from, right(from, 20));
		press(screen, 'Open outer');
		await settle();
		expect(document.querySelector('dialog')!.contains(rootElement())).toBe(true);
		await mouse('Dragged', { x: from.x, y: from.y - 300 });
		await mouse('Released', { x: from.x, y: from.y - 300 });
		await settle();

		expect(toastElement('Saved')).not.toHaveAttribute('data-swiping');
		expect(ondismiss).not.toHaveBeenCalled();

		await drag(from, right(from, 80));
		await mouse('Released', right(from, 80));
		await settle();

		expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'swipe' }));
		expect(document.querySelector('dialog')!.open).toBe(true);
	}
);
