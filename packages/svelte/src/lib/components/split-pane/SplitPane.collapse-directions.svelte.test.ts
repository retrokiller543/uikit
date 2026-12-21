// Collapsing and opening a pane in a right-to-left context and along a vertical split.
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
	type HostPanes,
	type HostProps
} from '../../test/split-pane-fixtures.js';

/** Three panes of 30, 40 and 30 percent that are at least 20; the first can collapse. */
const panes = (): HostPanes =>
	panesOf(...[30, 40, 30].map((size, at) => ({ size, min: 20, collapsible: at === 0 })));

/** Where the first pane's end is, and which keys move it: toward the pane shrinks it. */
const directions = [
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
		const by = (pixels: number) => ({ x: shrink.x * pixels, y: shrink.y * pixels });

		await renderSplit({ panes: panes(), oncollapsedchange, ...props });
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

		await mouse('Released', from);
		expect(oncollapsedchange.mock.calls).toEqual([[['a']], [[]]]);
	});

	test('arrow keys collapse the first pane at its smallest size and open it again', async () => {
		await renderSplit({ panes: panes(), step: 20, ...props });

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
