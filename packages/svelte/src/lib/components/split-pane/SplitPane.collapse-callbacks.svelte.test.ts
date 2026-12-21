// What a drag or key press does when `oncollapsedchange` throws or changes the component under it.
import { flushSync } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mouse, mouseDrag } from '../../test/real-pointer.js';
import { catchReportedErrors } from '../../test/reported-errors.js';
import {
	collapsedPanes,
	panesOf,
	path,
	percentages,
	renderSplit,
	rootElement,
	separators,
	type HostProps
} from '../../test/split-pane-fixtures.js';

const panes = panesOf({ size: 30, min: 20, collapsible: true }, { size: 40 }, { size: 30 });

/** Collapses the first pane by a key press or a drag, which goes on for 10px more before it ends. */
const gestures = {
	key: async () => {
		separators()[0].focus();
		await userEvent.keyboard('{Enter}');
	},
	drag: async () => {
		const [from, to] = path(separators()[0], { x: -70 });
		const further = { x: to.x - 40, y: to.y };

		await mouseDrag(from, to);
		await mouse('Dragged', further);
		await mouse('Released', further);
	}
};

test.each(['key', 'drag'] as const)(
	'an oncollapsedchange that throws ends the %s, and the next one works',
	async (kind) => {
		const { errors, stop } = catchReportedErrors();
		const onresize = vi.fn();
		const onresizeend = vi.fn();
		const oncollapsedchange = vi.fn().mockImplementationOnce(() => {
			throw new Error('broken');
		});

		onTestFinished(stop);
		await renderSplit({ panes, oncollapsedchange, onresize, onresizeend });

		await gestures[kind]();
		expect(errors).toHaveLength(1);
		expect(onresizeend).toHaveBeenCalledOnce();
		expect(rootElement()).not.toHaveAttribute('data-resizing');
		expect(collapsedPanes()).toEqual(['a']);

		onresize.mockClear();
		await userEvent.keyboard('{Enter}');

		expect(onresize).toHaveBeenCalledOnce();
		expect(collapsedPanes()).toEqual([]);
	}
);

test('an onresizeend that throws after a throwing oncollapsedchange hides neither error', async () => {
	const { errors, stop } = catchReportedErrors();
	const failing = (message: string) =>
		vi.fn().mockImplementationOnce(() => {
			throw new Error(message);
		});

	const onresizeend = failing('from onresizeend');

	onTestFinished(stop);
	await renderSplit({ panes, onresizeend, oncollapsedchange: failing('from oncollapsedchange') });

	await gestures.key();

	expect(errors).toEqual([new Error('from onresizeend'), new Error('from oncollapsedchange')]);
	expect(onresizeend).toHaveBeenCalledOnce();
	expect(collapsedPanes()).toEqual(['a']);
});

test.each<[string, 'key' | 'drag', Partial<HostProps>, string[], number[]]>([
	['collapsed is taken back', 'key', { collapsed: [] }, [], [30, 49, 21]],
	['collapsed is taken back', 'drag', { collapsed: [] }, [], [30, 49, 21]],
	['disabled is set', 'key', { disabled: true }, ['a'], [0, 70, 30]],
	['disabled is set', 'drag', { disabled: true }, ['a'], [0, 70, 30]],
	['the panes are reordered', 'drag', { panes: [...panes].reverse() }, ['a'], [30, 70, 0]]
])('when %s in oncollapsedchange, the %s ends once', async (_name, kind, change, ids, sizes) => {
	const calls: string[] = [];
	const screen = await renderSplit({
		panes,
		onresize: () => void calls.push('resize'),
		onresizeend: () => void calls.push('end'),
		oncollapsedchange: () => {
			void screen.rerender(change);
			flushSync();
		}
	});

	await gestures[kind]();

	expect(calls.indexOf('end')).toBe(calls.length - 1);
	expect(rootElement()).not.toHaveAttribute('data-resizing');
	expect(collapsedPanes()).toEqual(ids);
	expect(percentages()).toEqual(sizes);
});
