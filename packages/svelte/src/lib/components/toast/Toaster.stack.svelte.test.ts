import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { press } from '../../test/press.js';
import { mouse } from '../../test/real-pointer.js';
import { addStyles } from '../../test/styles.js';
import {
	closingStyles,
	pageField,
	renderToaster,
	rootElement,
	settle,
	toastElement,
	toastElements,
	withoutMoveBefore,
	type HostProps
} from '../../test/toaster-fixtures.js';

const peek = 10;
const gap = 20;
const heights = { One: 90, Two: 40, Three: 60 };

/** Renders toasts of different heights, `Three` the newest, under a theme with a gap and a peek. */
async function renderPile(props: HostProps = {}, titles: string[] = Object.keys(heights)) {
	addStyles(`[data-ui-toaster] { --ui-toaster-gap: ${gap}px; --ui-toaster-peek: ${peek}px }
		[data-ui-toast] { width: 200px; overflow: visible }`);
	const rendered = await renderToaster(props);

	for (const title of titles) {
		rendered.store(title, { id: title, duration: Infinity });
		await settle();
		toastElement(title).style.height = `${heights[title as keyof typeof heights]}px`;
	}

	await userEvent.hover(document.documentElement, { position: { x: 1, y: 1 } });
	await settle();

	return rendered;
}

/** How far a toast's two ends are from the edge the toaster sits at: the near one, then the far one. */
function span(title: string): [near: number, far: number] {
	const { top, bottom } = toastElement(title).getBoundingClientRect();
	const { clientHeight } = document.documentElement;
	const atTop = rootElement().dataset.position!.startsWith('top');

	return (atTop ? [top, bottom] : [clientHeight - bottom, clientHeight - top]).map(Math.round) as [
		number,
		number
	];
}

/** How visible the content of a toast is, as the computed opacity. */
const content = (title: string) =>
	getComputedStyle(toastElement(title).querySelector('[data-ui-toast-content]')!).opacity;

const spread = { Three: [0, 60], Two: [80, 120], One: [140, 230] };

function expectSpread(): void {
	expect(rootElement()).toHaveAttribute('data-expanded');
	for (const [title, ends] of Object.entries(spread)) expect(span(title)).toEqual(ends);
}

function expectPiled(): void {
	expect(rootElement()).not.toHaveAttribute('data-expanded');
	expect(span('Three')).toEqual([0, 60]);
	expect(span('Two')[1]).toBe(60 + peek);
	expect(span('One')[1]).toBe(60 + 2 * peek);
}

test.each(['top-end', 'bottom-end'] as const)(
	'%s piles by default, each toast peeking past the front one, and spreads on hover',
	async (position) => {
		const { screen } = await renderPile({ position });

		expect(rootElement()).toHaveAttribute('data-layout', 'stack');
		expectPiled();

		await userEvent.hover(toastElement('Three'));
		await settle();
		expectSpread();

		await userEvent.hover(pageField(screen));
		await settle();
		expectPiled();
	}
);

test.each(['top-end', 'bottom-end'] as const)(
	'a taller toast behind the front one is cut off at its edge (%s)',
	async (position) => {
		addStyles('[data-ui-toaster-viewport] { padding: 100px }');
		await renderPile({ position }, ['One', 'Three']);
		const [near, far] = span('One');
		const { left, top, bottom } = toastElement('One').getBoundingClientRect();
		const at = (fromEdge: number) =>
			document.elementFromPoint(
				left + 5,
				position === 'top-end' ? top - near + fromEdge : bottom + near - fromEdge
			);

		expect(near).toBeLessThan(100);
		expect(toastElement('One').contains(at(far - 2))).toBe(true);
		expect(toastElement('Three').contains(at(102))).toBe(true);
		expect(rootElement().contains(at(98))).toBe(false);
	}
);

test('focus and the hotkey spread the pile until focus leaves', async () => {
	const { screen } = await renderPile();

	toastElement('One').focus();
	await settle();
	expectSpread();

	pageField(screen).focus();
	await settle();
	expectPiled();

	await userEvent.keyboard('{F8}');
	await settle();
	expectSpread();
	expect(document.activeElement).toBe(toastElement('Three'));
});

test.each(['top-end', 'bottom-end'] as const)(
	'a pointer crossing the gap between spread toasts keeps them spread (%s)',
	async (position) => {
		await renderPile({ position });
		toastElement('Two').focus();
		await settle();
		const { left, top, height } = toastElement('Two').getBoundingClientRect();
		const inGap = position === 'top-end' ? top + height + gap / 2 : top - gap / 2;

		await mouse('Moved', { x: left + 50, y: top + height / 2 });
		await mouse('Moved', { x: left + 50, y: inGap });
		toastElement('Two').blur();
		await settle();

		expectSpread();
	}
);

test.each([
	['top-end', ['Three']],
	['bottom-end', ['Three']],
	['top-center', ['One', 'Two', 'Three']],
	['bottom-end', ['One', 'Two', 'Three']]
] as const)(
	'at %s, only the gaps between spread toasts %j are theirs, not the space beyond',
	async (position, titles) => {
		addStyles('[data-ui-toaster-viewport] { padding: 100px }');
		await renderPile({ position }, [...titles]);
		toastElement('Three').focus();
		await settle();

		const boxes = titles.map((title) => toastElement(title).getBoundingClientRect());
		const toasterAt = (x: number, y: number) =>
			rootElement().contains(document.elementFromPoint(x, y));

		for (const { left, top, bottom } of boxes) {
			const above = top - gap / 2;
			const below = bottom + gap / 2;

			expect(toasterAt(left + 50, above)).toBe(boxes.some((box) => box.bottom === top - gap));
			expect(toasterAt(left + 50, below)).toBe(boxes.some((box) => box.top === bottom + gap));
		}
	}
);

test('without a theme a pile shows the front toast alone and spreads without gaps', async () => {
	const { store } = await renderToaster();

	store('One');
	store('Two');
	await settle();

	expect(span('One')[1]).toBe(span('Two')[1]);
	expect([content('One'), content('Two')]).toEqual(['0', '1']);
	expect(toastElement('Two')).toHaveAttribute('data-front');
	expect(toastElement('One')).not.toHaveAttribute('data-front');

	toastElement('Two').focus();
	await settle();

	expect(span('One')[0]).toBe(span('Two')[1]);
	expect([content('One'), content('Two')]).toEqual(['1', '1']);
});

/** The pointer rests away from both corners, so that no toast is hovered. */
test.each([
	['bottom-end', 'top-start'],
	['top-start', 'bottom-end']
] as const)('open toasts move along from %s to %s and pile there', async (from, to) => {
	const { screen, store } = await renderPile({ position: from });
	const elements = toastElements();
	const { clientWidth } = document.documentElement;
	const expectSide = (position: typeof from | typeof to) => {
		const { left, right } = toastElement('Three').getBoundingClientRect();

		expect(position === 'top-start' ? left : clientWidth - right).toBe(0);
	};

	await mouse('Moved', { x: clientWidth / 2, y: document.documentElement.clientHeight / 2 });
	await settle();
	expectPiled();
	expectSide(from);
	await screen.rerender({ toaster: store, position: to });
	await settle();

	expect(rootElement()).toHaveAttribute('data-position', to);
	expectPiled();
	expectSide(to);

	toastElement('One').focus();
	await settle();
	expectSpread();
	expect(toastElements()).toEqual(elements);
	expect(elements.map((element) => element.dataset.state)).toEqual(['open', 'open', 'open']);
});

test('the toasts close up when one resizes or leaves', async () => {
	const { store } = await renderPile();

	toastElement('One').focus();
	toastElement('Three').style.height = '100px';
	await settle();
	expect([span('Two'), span('One')]).toEqual([
		[120, 160],
		[180, 270]
	]);

	store.dismiss('Two');
	await settle();
	expect(span('One')).toEqual([120, 210]);

	store.dismiss('Three');
	await settle();
	expect(span('One')).toEqual([0, 90]);
	expect(toastElement('One').style.getPropertyValue('--ui-toast-index')).toBe('0');
});

test('toasts beyond the limit take no place, and take the last one when they show again', async () => {
	const { store } = await renderPile({ limit: 2 });

	expect(toastElement('One').getClientRects()).toHaveLength(0);
	expect(span('Two')[1]).toBe(60 + peek);

	toastElement('Two').focus();
	store.dismiss('Three');
	await settle();

	expect(span('Two')).toEqual([0, 40]);
	expect(span('One')).toEqual([60, 150]);
});

test('a closing toast keeps its place while the others close up and the pile folds', async () => {
	addStyles(closingStyles);
	const { screen, store } = await renderPile();

	toastElement('One').focus();
	await settle();
	store.dismiss('Two');
	await settle();
	expect(span('Two')).toEqual(spread.Two);
	expect(span('One')).toEqual([80, 170]);

	pageField(screen).focus();
	await settle();

	expect(rootElement()).not.toHaveAttribute('data-expanded');
	expect(span('Two')).toEqual(spread.Two);
	expect(span('One')[1]).toBe(60 + peek);
});

test('a list neither piles nor spreads', async () => {
	await renderPile({ layout: 'list' });

	expect(span('Two')).toEqual(spread.Two);
	await userEvent.hover(toastElement('Three'));
	await settle();

	expect(rootElement()).toHaveAttribute('data-layout', 'list');
	expect(rootElement()).not.toHaveAttribute('data-expanded');
	expect(span('Two')).toEqual(spread.Two);
});

test.each([true, false])(
	'sizes are still followed after the move into a dialog (moveBefore: %s)',
	async (supported) => {
		if (!supported) withoutMoveBefore();

		const { screen } = await renderPile();

		press(screen, 'Open outer');
		await settle();
		toastElement('Three').style.height = '100px';
		toastElement('One').focus();
		await settle();

		expect(document.querySelector('dialog')!.contains(rootElement())).toBe(true);
		expect(span('Two')).toEqual([120, 160]);
	}
);
