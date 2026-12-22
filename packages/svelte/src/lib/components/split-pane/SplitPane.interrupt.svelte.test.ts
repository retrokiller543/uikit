// What happens to a drag when the component changes under it.
import { expect, test, vi } from 'vitest';
import { mouse, mouseDrag } from '../../test/real-pointer.js';
import {
	lengthFor,
	panesOf,
	path,
	percentages,
	renderSplit,
	rootElement,
	separators,
	type HostProps
} from '../../test/split-pane-fixtures.js';

/** Drags the first of two separators 30px to the right and holds it there. */
async function dragging(props: Partial<HostProps> = {}) {
	const onresize = vi.fn();
	const onresizeend = vi.fn();
	const panes = panesOf({ size: 40 }, { size: 30 }, 'c');
	const screen = await renderSplit({ panes, onresize, onresizeend, ...props });
	const [from, to] = path(separators()[0], { x: 30 });

	await mouseDrag(from, to);

	return { screen, onresize, onresizeend, to, further: { x: to.x + 30, y: to.y } };
}

const abc = { a: 50, b: 20, c: 30 };

test.each<[string, Partial<HostProps>, number[]]>([
	['disabled is set', { disabled: true }, [50, 20, 30]],
	[
		'a pane is added',
		{ panes: panesOf('a', 'b', 'c', 'd'), width: lengthFor(4) },
		[37.5, 15, 22.5, 25]
	],
	['another pane is removed', { panes: panesOf('a', 'b'), width: lengthFor(2) }, [71.4, 28.6]],
	['its own pane is removed', { panes: panesOf('b', 'c'), width: lengthFor(2) }, [40, 60]],
	['the panes are reordered', { panes: panesOf('c', 'b', 'a') }, [30, 20, 50]]
])('a drag ends once, at the sizes it reached, when %s', async (_name, change, expected) => {
	const { screen, onresize, onresizeend, further } = await dragging();

	await screen.rerender(change);

	expect(onresizeend).toHaveBeenCalledOnce();
	const { sizes, before, after } = onresizeend.mock.lastCall![0];
	expect(Object.keys(sizes)).toEqual(['a', 'b', 'c']);
	for (const [id, size] of Object.entries(abc)) expect(sizes[id]).toBeCloseTo(size);

	expect([before.id, after.id]).toEqual(['a', 'b']);
	expect(rootElement()).not.toHaveAttribute('data-resizing');

	onresize.mockClear();
	await mouse('Dragged', further);
	await mouse('Released', further);

	expect(onresize).not.toHaveBeenCalled();
	expect(onresizeend).toHaveBeenCalledOnce();
	expect(percentages()).toEqual(expected);
});

test('new objects for the same panes do not end a drag', async () => {
	const { screen, onresizeend, further } = await dragging();

	await screen.rerender({ panes: panesOf({ label: 'New' }, 'b', 'c') });
	await mouse('Dragged', further);
	expect(onresizeend).not.toHaveBeenCalled();
	await mouse('Released', further);

	expect(onresizeend).toHaveBeenCalledOnce();
	expect(percentages()).toEqual([60, 10, 30]);
});

test('unmounting during a drag reports its end', async () => {
	const { screen, onresizeend, further } = await dragging();

	await screen.unmount();
	await mouse('Released', further);

	expect(onresizeend).toHaveBeenCalledOnce();
});

test('a new pane after a resize gets an equal share of the resized panes', async () => {
	const { screen, to } = await dragging();
	await mouse('Released', to);

	await screen.rerender({ panes: panesOf('a', 'b', 'c', 'd'), width: lengthFor(4) });

	expect(percentages()).toEqual([37.5, 15, 22.5, 25]);
});
