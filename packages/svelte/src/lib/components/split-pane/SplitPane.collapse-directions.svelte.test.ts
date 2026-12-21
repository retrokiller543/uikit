// Collapsing and opening the first pane in each direction a split can run.
import { describe, expect, test, vi } from 'vitest';
import { mouse, mouseDrag } from '../../test/real-pointer.js';
import {
	collapsedPanes,
	panesOf,
	path,
	percentages,
	press,
	renderSplit,
	separators,
	three,
	type HostProps
} from '../../test/split-pane-fixtures.js';

/** Where the first pane's end is, and which keys move it: toward the pane shrinks it. */
const directions = [
	['left-to-right', {}, { x: -1, y: 0 }, '{ArrowLeft}', '{ArrowRight}'],
	['right-to-left', { dir: 'rtl' }, { x: 1, y: 0 }, '{ArrowRight}', '{ArrowLeft}'],
	['vertical', { orientation: 'vertical' }, { x: 0, y: -1 }, '{ArrowUp}', '{ArrowDown}']
] as const satisfies readonly [
	string,
	Partial<HostProps>,
	{ x: number; y: number },
	string,
	string
][];

describe.each(directions)('%s', (_name, props, shrink, toward, away) => {
	test('a drag collapses the first pane and opens it again in one gesture', async () => {
		const oncollapsedchange = vi.fn();
		const onresizeend = vi.fn();
		const by = (pixels: number) => ({ x: shrink.x * pixels, y: shrink.y * pixels });

		await renderSplit({ panes: three('a'), oncollapsedchange, onresizeend, ...props });
		const [from, held] = path(separators()[0], by(57));
		const [, past] = path(separators()[0], by(120));

		await mouseDrag(from, held);
		expect(percentages()).toEqual([20, 50, 30]);
		expect(collapsedPanes()).toEqual([]);

		await mouse('Dragged', past);
		expect(percentages()).toEqual([0, 70, 30]);
		expect(collapsedPanes()).toEqual(['a']);

		await mouse('Dragged', from);
		expect(percentages()).toEqual([30, 40, 30]);
		expect(collapsedPanes()).toEqual([]);
		expect(onresizeend).not.toHaveBeenCalled();

		await mouse('Released', from);
		expect(oncollapsedchange.mock.calls).toEqual([[['a']], [[]]]);
		expect(onresizeend).toHaveBeenCalledOnce();
	});

	test('arrow keys collapse the first pane at its smallest size and open it again', async () => {
		await renderSplit({ panes: three('a'), step: 20, ...props });

		await press(0, toward);
		expect(percentages()).toEqual([20, 50, 30]);
		expect(collapsedPanes()).toEqual([]);

		await press(0, toward);
		expect(percentages()).toEqual([0, 70, 30]);
		expect(collapsedPanes()).toEqual(['a']);

		await press(0, away);
		expect(percentages()).toEqual([20, 50, 30]);
		expect(collapsedPanes()).toEqual([]);
	});
});
