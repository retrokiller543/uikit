import { describe, expect, test } from 'vitest';
import { expectContract } from '../../test/contract.js';
import { dragMarkup } from '../../test/toaster-fixtures.js';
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
	settle
} from '../../test/split-pane-fixtures.js';

const values = (separator: HTMLElement) =>
	['min', 'max', 'now'].map((name) => Number(separator.getAttribute(`aria-value${name}`)));

describe('markup', () => {
	test.each(['horizontal', 'vertical'] as const)(
		'keeps to the contract, %s',
		async (orientation) => {
			await renderSplit({
				panes: panesOf('a', 'b', { collapsible: true }),
				collapsed: ['c'],
				orientation,
				disabled: true,
				class: 'mine'
			});

			expectContract(rootElement(), 'split-pane', { ignore: ['data-testid', ...dragMarkup] });
			expect(rootElement()).toHaveClass('mine');
			expect(paneElements()).toHaveLength(3);
			expect(separators()).toHaveLength(2);
		}
	);

	test('one pane has no separator and an empty list leaves the root empty', async () => {
		const screen = await renderSplit({ panes: panesOf('a') });

		expect(separators()).toHaveLength(0);
		expect(percentages()).toEqual([100]);

		await screen.rerender({ panes: [] });

		expect(rootElement().childElementCount).toBe(0);
	});

	test('the pane snippet renders every pane, with the pane and its state', async () => {
		await renderSplit({ panes: panesOf({ size: 30, note: 'extra' }, 'b') });

		expect(paneElements()[0]).toHaveTextContent('A extra 0/2 horizontal 30.0');
		expect(paneElements()[1]).toHaveTextContent('B 1/2 horizontal 70.0');
	});

	test('without it each pane renders its own content', async () => {
		await renderSplit({ panes: panesOf({ note: 'extra' }, 'b'), ownContent: true });

		expect(paneElements().map((pane) => pane.textContent.trim())).toEqual([
			'Own a extra 0',
			'Own b plain 1'
		]);
	});
});

describe('accessibility', () => {
	test('a separator names, controls and measures the pane before it', async () => {
		await renderSplit({ panes: panesOf({ size: 30, min: 10 }, { min: 20 }) });
		const [separator] = separators();

		expect(separator).toHaveAttribute('role', 'separator');
		expect(separator).toHaveAttribute('tabindex', '0');
		expect(separator).toHaveAttribute('aria-orientation', 'vertical');
		expect(separator).toHaveAttribute('aria-controls', paneElements()[0].id);
		expect(separator).toHaveAccessibleName('Resize A');
		expect(values(separator)).toEqual([10, 80, 30]);
	});

	test('labels.separator names it from both panes, and vertical panes have a horizontal one', async () => {
		await renderSplit({
			panes: panesOf('a', 'b'),
			orientation: 'vertical',
			labels: { separator: (before, after) => `${before.label} | ${after.label}` }
		});

		expect(separators()[0]).toHaveAccessibleName('A | B');
		expect(separators()[0]).toHaveAttribute('aria-orientation', 'horizontal');
	});

	test('pixel limits reach the values and the snippets once measured, and follow the size', async () => {
		const screen = await renderSplit({ panes: panesOf({ size: 20, min: '90px' }, 'b') });
		await settle();

		expect(values(separators()[0])).toEqual([30, 100, 30]);
		expect(paneElements()[0]).toHaveTextContent('A 0/2 horizontal 30.0');

		await screen.rerender({ width: lengthFor(2, 360) });
		await settle();

		expect(values(separators()[0])).toEqual([25, 100, 25]);
	});

	test('pixel limits are measured again when the number of separators changes', async () => {
		const screen = await renderSplit({
			panes: panesOf({ size: 20, min: '90px' }, 'b'),
			width: '188px'
		});
		await settle();
		expect(values(separators()[0])[2]).toBe(50);

		await screen.rerender({ panes: panesOf({ size: 20, min: '90px' }, 'b', 'c', 'd') });
		await settle();

		expect(values(separators()[0])[2]).toBe(Math.round((90 / 164) * 100));
	});
});

describe('the list of panes', () => {
	test('a new pane gets an equal share, and the others keep their proportions and state', async () => {
		const screen = await renderSplit({
			panes: panesOf({ id: 'a', size: 20 }, 'b'),
			width: lengthFor(3)
		});
		const field = screen.getByLabelText('Field a');
		await field.fill('typed');

		await screen.rerender({ panes: panesOf('c', 'b', { id: 'a', size: 20 }) });

		expect(percentages()).toEqual([33.3, 53.3, 13.3]);
		await expect.element(field).toHaveValue('typed');
	});

	test('a removed pane leaves its room to the others in proportion, and may come back', async () => {
		const all = panesOf({ size: 20 }, { size: 30 }, { size: 50 });
		const screen = await renderSplit({ panes: all });

		await screen.rerender({ panes: all.slice(0, 2), width: lengthFor(2) });
		expect(percentages()).toEqual([40, 60]);

		await screen.rerender({ panes: all, width: lengthFor(3) });
		expect(percentages()).toEqual([20, 30, 50]);
	});

	test('stored sizes win, are scaled, and start over when they are replaced or taken away', async () => {
		const screen = await renderSplit({
			panes: panesOf({ size: 50 }, 'b'),
			sizes: { a: 10, b: 30, gone: 60 }
		});
		expect(percentages()).toEqual([25, 75]);

		await screen.rerender({ sizes: { a: 60, b: 40 } });
		expect(percentages()).toEqual([60, 40]);

		await screen.rerender({ sizes: undefined });
		expect(percentages()).toEqual([50, 50]);
	});
});

describe('errors', () => {
	test.each([
		['a repeated id', { panes: panesOf('a', 'a') }, /SplitPane pane id "a" is not unique/],
		['an empty id', { panes: panesOf('') }, /SplitPane pane 0 needs a non-empty id/],
		['a bad size', { panes: panesOf({ size: NaN }) }, /^SplitPane: size/],
		['a bad stored size', { panes: panesOf('a'), sizes: { a: -1 } }, /^SplitPane: size/],
		['a bad limit', { panes: panesOf({ min: 120 }) }, /^SplitPane: min/],
		['a bad step', { panes: panesOf('a'), step: 0 }, /^SplitPane: step/]
	])('throws for %s', async (_name, props, message) => {
		await expect(renderSplit(props)).rejects.toThrow(message);
	});
});

test('a hidden SplitPane does not measure and recovers when it is shown', async () => {
	const screen = await renderSplit({
		panes: panesOf({ size: 10, min: '60px' }, 'b'),
		width: '0px'
	});
	await settle();

	expect(values(separators()[0])).toEqual([0, 100, 10]);

	await screen.rerender({ width: lengthFor(2) });
	await settle();

	expect(pixels()[0]).toBeCloseTo(60, 0);
	expect(values(separators()[0])[2]).toBe((60 / ROOM) * 100);
});
