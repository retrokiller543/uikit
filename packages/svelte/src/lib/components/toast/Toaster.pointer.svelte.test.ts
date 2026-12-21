// Swipes and presses by the browser's own mouse and touch screen, for what synthetic events do not do.
import { createRawSnippet } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { press } from '../../test/press.js';
import { mouse, mouseClick as click, mouseDrag as drag, touch } from '../../test/real-pointer.js';
import { centre } from '../../test/sortable-fixtures.js';
import { addStyles } from '../../test/styles.js';
import { blank, renderRoomy, right } from '../../test/roomy-toaster.js';
import {
	closingStyles,
	fakeTimers,
	pageField,
	pass,
	rootElement,
	settle,
	stampEvents,
	toastElement,
	toastElements,
	withoutMoveBefore
} from '../../test/toaster-fixtures.js';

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

test('a pen swipes a toast away, also from its text, and a short swipe springs back', async () => {
	const ondismiss = vi.fn();
	const pressed = vi.fn();
	const { store } = await renderRoomy();

	store('Saved with a long title', { ondismiss });
	await settle();
	const toast = toastElement('Saved');
	const from = centre(toast.querySelector('[data-ui-toast-title]')!);
	toast.addEventListener('pointerdown', pressed);

	stampEvents(1000);
	await drag(from, right(from, 40), 'pen');
	expect(toast).toHaveAttribute('data-swiping');
	expect(toast.style.getPropertyValue('--ui-toast-swipe-x')).toBe('40px');
	stampEvents(6000);
	await mouse('Released', right(from, 40), 'pen');
	await settle();

	expect(toast).not.toHaveAttribute('data-swiping');
	expect(toast.style.getPropertyValue('--ui-toast-swipe-x')).toBe('0px');
	expect(toast).toHaveAttribute('data-state', 'open');
	expect(ondismiss).not.toHaveBeenCalled();

	stampEvents(10_000);
	await drag(from, right(from, 50), 'pen');
	stampEvents(15_000);
	await mouse('Released', right(from, 50), 'pen');
	await settle();

	expect(pressed.mock.calls.map(([event]) => [event.pointerType, event.isTrusted])).toEqual([
		['pen', true],
		['pen', true]
	]);
	expect(String(getSelection())).toBe('');
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'swipe' }));
	expect(toastElements()).toHaveLength(0);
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

test.each(['the keyboard', 'another pointer'])(
	'a toast closed during a swipe lets a click by %s through, and swallows its own',
	async (by) => {
		addStyles(closingStyles);
		const { screen, store } = await renderRoomy();

		store('Saved');
		await settle();
		const onclick = recordClicks();
		const from = blank('Saved');
		const field = pageField(screen);
		const opener = screen.getByRole('button', { name: 'Open outer' }).element() as HTMLElement;
		await drag(from, right(from, 60));
		store.dismiss();
		await settle();

		if (by === 'the keyboard') {
			opener.focus();
			await userEvent.keyboard('{Enter}');
		} else {
			// Dispatched: after a real tap, Chromium sends no click for the mouse at all.
			for (const type of ['pointerdown', 'pointerup', 'click'])
				field.dispatchEvent(
					new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch' })
				);
		}

		expect(onclick.mock.calls.map(([event]) => event.target)).toEqual([
			by === 'the keyboard' ? opener : field
		]);
		await mouse('Released', right(from, 60));
		await settle();

		expect(onclick).toHaveBeenCalledOnce();
	}
);

test('a click without a pointer id, as from an older browser, is swallowed too', async () => {
	addStyles(closingStyles);
	const { screen, store } = await renderRoomy();

	store('Saved');
	await settle();
	const onclick = recordClicks();
	const from = blank('Saved');
	await drag(from, right(from, 60));
	store.dismiss();
	await settle();
	pageField(screen).dispatchEvent(new MouseEvent('click', { bubbles: true }));
	await mouse('Released', right(from, 60));
	await settle();

	expect(onclick).not.toHaveBeenCalled();
});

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

test('a dialog under a toast closes only by a press and a release on its backdrop', async () => {
	const { screen, store } = await renderRoomy();

	store('Saved with a long title');
	press(screen, 'Open outer');
	await settle();
	const dialog = document.querySelector('dialog')!;
	const text = centre(toastElement('Saved').querySelector('[data-ui-toast-title]')!);
	const backdrop = { x: 5, y: 5 };
	expect(dialog.contains(toastElement('Saved'))).toBe(true);
	expect(text.y).toBeGreaterThan(dialog.getBoundingClientRect().bottom);

	await drag(text, backdrop);
	expect(String(getSelection())).not.toBe('');
	await mouse('Released', backdrop);
	await settle();
	expect(dialog.open).toBe(true);
	getSelection()!.removeAllRanges();

	await drag(backdrop, blank('Saved'));
	await mouse('Released', blank('Saved'));
	await settle();
	expect(dialog.open).toBe(true);

	await click(backdrop);
	await settle();
	expect(dialog.open).toBe(false);
});

/** A red square, as large as given, for an `<img>`. */
const picture = (attributes = '') =>
	`<img ${attributes} width="30" height="30" alt="" src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30'><rect width='30' height='30' fill='red'/></svg>" />`;

test.each([
	['an image', picture(), true],
	['an image an app made draggable', picture('draggable="true"'), false],
	['an image in a draggable element', `<div draggable="true">${picture()}</div>`, false],
	['an image in a link', `<a href="#x">${picture()}</a>`, false]
])('a mouse drag from %s swipes or drags it', async (_, html, swipes) => {
	const dragged = vi.fn();
	const ondismiss = vi.fn();
	const { store } = await renderRoomy();

	document.addEventListener('dragstart', dragged);
	onTestFinished(() => document.removeEventListener('dragstart', dragged));
	store.custom(
		createRawSnippet(() => ({ render: () => `<div>${html}</div>` })),
		{
			title: 'Picture',
			ondismiss
		}
	);
	await settle();
	const image = toastElements()[0].querySelector('img')!;
	await image.decode();
	const from = centre(image);
	await drag(from, right(from, 80));
	expect(toastElements()[0].hasAttribute('data-swiping')).toBe(swipes);
	expect(dragged.mock.calls.map(([event]) => event.defaultPrevented)).toEqual([swipes]);
	await mouse('Released', right(from, 80));
	await settle();

	expect(ondismiss).toHaveBeenCalledTimes(swipes ? 1 : 0);
});
