// The browser lays the panes out by CSS alone; these tests compare that with what the script works out.
import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { addStyles } from '../../test/styles.js';
import {
	lengthFor,
	paneElements,
	panesOf,
	percentages,
	pixels,
	renderSplit,
	ROOM,
	rootElement,
	separators,
	settle,
	type HostPanes
} from '../../test/split-pane-fixtures.js';
import { distribute, initialSizes, readLimits, resolveBounds } from './sizing.js';

/** What the script says the browser shows, in pixels. */
function computed(panes: HostPanes, room: number): number[] {
	const bounds = resolveBounds(readLimits(panes), room);

	return distribute(initialSizes(panes), bounds).map((size) => (size / 100) * room);
}

const cases: [name: string, panes: HostPanes][] = [
	['no limits', panesOf({ size: 30 }, 'b')],
	['a percentage min', panesOf({ size: 10, min: 25 }, 'b')],
	['a percentage max', panesOf({ size: 80, max: 60 }, 'b')],
	['a pixel min', panesOf({ size: 10, min: '100px' }, 'b')],
	['a pixel max', panesOf({ size: 80, max: '120.5px' }, 'b')],
	['three panes in proportion', panesOf({ size: 10, min: '90px' }, { size: 30 }, { size: 60 })],
	['limits that set off others', panesOf({ size: 10, min: 40 }, { size: 30 }, { max: '105px' })],
	[
		'four panes with mixed limits',
		panesOf({ min: '100px' }, { size: 50, max: 30 }, { size: 5 }, { max: '40px' })
	],
	['minimums that cannot all hold', panesOf({ min: '250px' }, { min: '200px' }, 'c')],
	['every pane at its max', panesOf({ max: 20 }, { max: '50px' })],
	['a pane of size 0', panesOf({ size: 0 }, { size: 100 })],
	['a pane of size 0 beside one at its max', panesOf({ size: 0 }, { size: 100, max: '120px' })],
	[
		'two panes of size 0 beside one at its max',
		panesOf({ size: 0 }, { size: 0, max: 10 }, { size: 100, max: 50 })
	],
	[
		'sizes below the smallest weight beside one at its max',
		panesOf({ size: 0 }, { size: 0.0001 }, { size: 99.9999, max: 50 })
	],
	['a tiny pane beside one at its max', panesOf({ size: 0.001 }, { size: 99.999, max: 50 })]
];

test.each(cases)('the browser shows the computed sizes: %s', async (_name, panes) => {
	for (const orientation of ['horizontal', 'vertical'] as const) {
		const screen = await renderSplit({ panes, orientation });
		const expected = computed(panes, ROOM);

		pixels().forEach((size, index) => expect(size).toBeCloseTo(expected[index], 0));
		await screen.unmount();
	}
});

test('padding on a pane and a thicker separator do not change the sizes', async () => {
	addStyles(`
		[data-ui-split-pane] { --ui-split-pane-separator-size: 20px; padding: 10px; border: 1px solid }
		[data-ui-split-pane-pane] { padding: 12px }
	`);
	await renderSplit({ panes: panesOf({ size: 20 }, { size: 30, min: 30 }, 'c'), width: '362px' });

	expect(percentages()).toEqual([20, 30, 50]);
});

test('a limit gives way when there is room again, and never changes the stored sizes', async () => {
	const onsizes = vi.fn();
	const panes = panesOf({ size: 25, min: '100px' }, 'b');
	const screen = await renderSplit({ panes, onsizes, width: lengthFor(2, 200) });
	expect(pixels()).toEqual([100, 100]);

	await screen.rerender({ width: lengthFor(2, 800) });

	expect(pixels()).toEqual([200, 600]);
	expect(onsizes.mock.calls).toEqual([[undefined]]);
});

test('each pane scrolls its own overflow', async () => {
	addStyles('[data-testid=split] p { width: 900px; height: 900px }');
	await renderSplit({ panes: panesOf('a', 'b') });

	expect(percentages()).toEqual([50, 50]);
	expect(rootElement().scrollWidth).toBe(rootElement().clientWidth);

	for (const pane of paneElements()) {
		pane.scrollTo(50, 60);
		expect([pane.scrollLeft, pane.scrollTop]).toEqual([50, 60]);
	}
});

test('panes follow the writing direction', async () => {
	await renderSplit({ panes: panesOf({ size: 20 }, 'b'), dir: 'rtl' });
	const [first, second] = paneElements().map((pane) => pane.getBoundingClientRect().left);

	expect(first).toBeGreaterThan(second);
});

test('a nested SplitPane fills its pane and inherits neither sizes nor limits', async () => {
	addStyles('[data-testid=split] :is(p, input) { display: none }');
	const nested = panesOf({ id: 'x', size: 75 }, 'y');
	await renderSplit({ panes: panesOf({ size: 60, min: '100px', max: 70, nested }, 'b', 'c') });
	const inner = page.getByTestId('nested').element() as HTMLElement;

	expect(percentages()).toEqual([60, 20, 20]);
	expect(inner.getBoundingClientRect().height).toBe(200);
	expect(pixels(inner)).toEqual([144, 48]);
	expect(paneElements(inner)[0].getBoundingClientRect().width).toBe(180);
});

test('a separator that gets thicker alone changes the room the pixel limits are read against', async () => {
	await renderSplit({ panes: panesOf({ size: 50, max: '100px' }, 'b') });
	const [separator] = separators();
	await settle();
	expect(separator.getAttribute('aria-valuemax')).toBe('33');

	rootElement().style.setProperty('--ui-split-pane-separator-size', '28px');

	await expect.poll(() => separator.getAttribute('aria-valuemax')).toBe('36');
});
