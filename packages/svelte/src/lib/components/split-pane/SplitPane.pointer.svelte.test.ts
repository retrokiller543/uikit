// Drags by the browser's own mouse, pen and touch screen.
import { expect, onTestFinished, test, vi } from 'vitest';
import { mouse, mouseDrag, mouseSwipe, touch } from '../../test/real-pointer.js';
import { catchReportedErrors } from '../../test/reported-errors.js';
import { firePointer } from '../../test/sortable-fixtures.js';
import {
	paneElements,
	panesOf,
	path,
	percentages,
	pixels,
	renderSplit,
	rootElement,
	separators
} from '../../test/split-pane-fixtures.js';

test.each(['mouse', 'pen'] as const)('a %s drags a separator without a jump', async (type) => {
	await renderSplit({ panes: panesOf('a', 'b') });
	const [from, to] = path(separators()[0], { x: 60 });

	await mouseDrag(from, { x: from.x + 1, y: from.y }, type);
	expect(pixels()[0]).toBeCloseTo(151, 0);

	await mouse('Dragged', to, type);
	expect(percentages()).toEqual([70, 30]);
	expect(rootElement()).toHaveAttribute('data-resizing');
	expect(separators()[0]).toHaveAttribute('data-resizing');

	await mouse('Released', to, type);
	expect(rootElement()).not.toHaveAttribute('data-resizing');
	expect(separators()[0]).not.toHaveAttribute('data-resizing');
});

test('a finger drags a separator', async () => {
	await renderSplit({ panes: panesOf('a', 'b'), orientation: 'vertical' });
	const [from, to] = path(separators()[0], { y: -30 });

	await touch('Start', from);
	await touch('Move', { x: from.x, y: from.y - 10 });
	await touch('Move', to);
	await touch('End', to);

	expect(percentages()).toEqual([40, 60]);
});

test('the separator follows the pointer in a right-to-left context', async () => {
	await renderSplit({ panes: panesOf('a', 'b'), dir: 'rtl' });

	await mouseSwipe(...path(separators()[0], { x: -60 }));

	expect(percentages()).toEqual([70, 30]);
});

test('a drag starts from the sizes shown when a limit holds a pane back', async () => {
	await renderSplit({ panes: panesOf({ size: 10, min: '90px' }, 'b') });

	await mouseSwipe(...path(separators()[0], { x: 30 }));

	expect(percentages()).toEqual([40, 60]);
});

test('pushing past a pane at its min and moving back puts every pane back', async () => {
	const onresizeend = vi.fn();
	await renderSplit({ panes: panesOf({ size: 40 }, { size: 30, min: 20 }, 'c'), onresizeend });
	const [from, to] = path(separators()[0], { x: 90 });

	await mouseDrag(from, to);
	expect(percentages()).toEqual([70, 20, 10]);

	await mouse('Dragged', from);
	expect(percentages()).toEqual([40, 30, 30]);

	await mouse('Released', from);
	expect(onresizeend).toHaveBeenCalledOnce();
});

test('reports each change and one end; a press without a move reports nothing', async () => {
	const onresize = vi.fn();
	const onresizeend = vi.fn();
	const panes = panesOf('a', 'b', 'c');
	await renderSplit({ panes, sizes: { a: 20, b: 40, c: 40 }, onresize, onresizeend });
	const [from, to] = path(separators()[1], { x: 30 });

	await mouse('Pressed', from);
	await mouse('Released', from);
	expect(onresize).not.toHaveBeenCalled();

	await mouseSwipe(from, to);

	const changes = onresize.mock.calls.map(([event]) => event);
	expect(changes[0].previousSizes).toEqual({ a: 20, b: 40, c: 40 });
	changes.slice(1).forEach((change, index) => {
		expect(change.previousSizes).toEqual(changes[index].sizes);
	});

	expect(changes.at(-1)).toMatchObject({ before: panes[1], after: panes[2], source: 'pointer' });
	expect(onresizeend).toHaveBeenCalledOnce();
	expect(onresizeend.mock.lastCall![0]).toMatchObject({
		startSizes: { a: 20, b: 40, c: 40 },
		sizes: changes.at(-1).sizes,
		source: 'pointer'
	});
	expect(onresizeend.mock.lastCall![0].sizes.b).toBeCloseTo(50);
});

// Chromium selects nothing while the pointer is captured; the style is what other browsers need.
test('a drag across the text of a pane selects none of it', async () => {
	await renderSplit({ panes: panesOf('a', 'b') });
	const [from] = path(separators()[0], {});
	const text = paneElements()[1].querySelector('p')!.getBoundingClientRect();

	await mouseSwipe(from, { x: text.right - 5, y: text.bottom - 2 });

	expect(percentages()[0]).toBeGreaterThan(90);
	expect(getSelection()?.toString()).toBe('');
	expect(getComputedStyle(separators()[0]).userSelect).toBe('none');
});

test('a drag goes on over an iframe', async () => {
	await renderSplit({ panes: panesOf('a', { frame: true }) });
	const [frame] = document.querySelectorAll('iframe');
	frame.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%; border: 0';
	paneElements()[1].style.position = 'relative';

	await mouseSwipe(...path(separators()[0], { x: 90 }));

	expect(percentages()).toEqual([80, 20]);
});

test('dragging in a nested SplitPane leaves the outer one alone', async () => {
	const nested = panesOf('x', 'y');
	const screen = await renderSplit({ panes: panesOf({ nested }, 'b') });
	const inner = screen.getByTestId('nested').element() as HTMLElement;
	const before = pixels(inner);

	await mouseSwipe(...path(separators(inner)[0], { x: 20, y: -20 }));

	expect(percentages()).toEqual([50, 50]);
	expect(pixels(inner)[0]).toBeCloseTo(before[0] - 20, 0);
});

test('a cancelled drag keeps the sizes it reached and ends like a release', async () => {
	const onresizeend = vi.fn();
	await renderSplit({ panes: panesOf('a', 'b'), onresizeend });
	const [separator] = separators();
	const [from, to] = path(separator, { x: 30 });

	firePointer(separator, 'pointerdown', from, 'touch');
	firePointer(separator, 'pointermove', to, 'touch');
	firePointer(separator, 'pointercancel', to, 'touch');

	expect(onresizeend).toHaveBeenCalledOnce();
	await expect.poll(percentages).toEqual([60, 40]);
});

test('a second finger on another separator does not disturb the drag', async () => {
	const onresizeend = vi.fn();
	await renderSplit({ panes: panesOf({ size: 40 }, { size: 20 }, 'c'), onresizeend });
	const [first, second] = separators();
	const [from, to] = path(first, { x: -30 });
	const [otherFrom, otherTo] = path(second, { x: 30 });

	firePointer(first, 'pointerdown', from, 'touch', 1);
	firePointer(second, 'pointerdown', otherFrom, 'touch', 2);
	firePointer(first, 'pointermove', to, 'touch', 1);
	firePointer(second, 'pointermove', otherTo, 'touch', 2);
	firePointer(second, 'pointerup', otherTo, 'touch', 2);
	expect(onresizeend).not.toHaveBeenCalled();
	firePointer(first, 'pointerup', to, 'touch', 1);

	expect(onresizeend).toHaveBeenCalledOnce();
	await expect.poll(percentages).toEqual([30, 30, 40]);
});

test('an onresize that throws ends the drag with onresizeend once, and the next one works', async () => {
	const onresize = vi.fn().mockImplementationOnce(() => {
		throw new Error('broken');
	});
	const onresizeend = vi.fn();

	const { errors, stop } = catchReportedErrors();

	onTestFinished(stop);
	await renderSplit({ panes: panesOf('a', 'b'), onresize, onresizeend });
	const [separator] = separators();
	const [from, to] = path(separator, { x: 30 });

	firePointer(separator, 'pointerdown', from);
	firePointer(separator, 'pointermove', to);
	expect(errors).toEqual([new Error('broken')]);
	expect(onresizeend).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({ sizes: { a: 60, b: 40 }, startSizes: { a: 50, b: 50 } })
	);
	await expect.poll(() => rootElement().hasAttribute('data-resizing')).toBe(false);

	firePointer(separator, 'pointerup', to);
	expect(onresizeend).toHaveBeenCalledOnce();

	await mouseSwipe(...path(separator, { x: 30 }));
	expect(percentages()).toEqual([70, 30]);
});
