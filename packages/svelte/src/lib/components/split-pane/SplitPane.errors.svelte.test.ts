// What a drag or key press does when `onresizeend` throws, and when a key comes during a drag.
import { expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mouse, mouseDrag } from '../../test/real-pointer.js';
import { catchReportedErrors } from '../../test/reported-errors.js';
import {
	panesOf,
	path,
	percentages,
	renderSplit,
	rootElement,
	separators
} from '../../test/split-pane-fixtures.js';

/** An `onresizeend` that throws once. */
const breaking = () =>
	vi.fn().mockImplementationOnce(() => {
		throw new Error('broken');
	});

test('an onresizeend that throws after a drag ends it, and the next drag works', async () => {
	const { errors, stop } = catchReportedErrors();
	const onresizeend = breaking();

	onTestFinished(stop);
	await renderSplit({ panes: panesOf('a', 'b'), onresizeend });
	const [from, to] = path(separators()[0], { x: 30 });

	await mouseDrag(from, to);
	await mouse('Released', to);

	expect(errors).toHaveLength(1);
	expect(rootElement()).not.toHaveAttribute('data-resizing');
	expect(percentages()).toEqual([60, 40]);

	const [again, back] = path(separators()[0], { x: -30 });

	await mouseDrag(again, back);
	await mouse('Released', back);

	expect(onresizeend).toHaveBeenCalledTimes(2);
	expect(percentages()).toEqual([50, 50]);
});

test('an onresizeend that throws after a key press ends it, and the next press works', async () => {
	const { errors, stop } = catchReportedErrors();
	const onresizeend = breaking();

	onTestFinished(stop);
	await renderSplit({ panes: panesOf('a', 'b'), onresizeend });
	separators()[0].focus();

	await userEvent.keyboard('{ArrowRight}');

	expect(errors).toHaveLength(1);
	expect(rootElement()).not.toHaveAttribute('data-resizing');
	expect(percentages()).toEqual([55, 45]);

	await userEvent.keyboard('{ArrowRight}');

	expect(onresizeend).toHaveBeenCalledTimes(2);
	expect(percentages()).toEqual([60, 40]);
});

test('an onresize that throws on a key press still ends it, and no error is lost', async () => {
	const { errors, stop } = catchReportedErrors();

	onTestFinished(stop);
	const onresize = vi.fn().mockImplementationOnce(() => {
		throw new Error('from onresize');
	});

	const onresizeend = vi.fn().mockImplementationOnce(() => {
		throw new Error('from onresizeend');
	});

	await renderSplit({ panes: panesOf('a', 'b'), onresize, onresizeend });
	separators()[0].focus();

	await userEvent.keyboard('{ArrowRight}');

	expect(errors).toEqual([new Error('from onresizeend'), new Error('from onresize')]);
	expect(onresizeend).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({ sizes: { a: 55, b: 45 }, source: 'keyboard' })
	);
	expect(rootElement()).not.toHaveAttribute('data-resizing');

	await userEvent.keyboard('{ArrowRight}');

	expect(onresizeend).toHaveBeenCalledTimes(2);
	expect(percentages()).toEqual([60, 40]);
});

test('a key on a separator during a drag changes nothing, and the drag goes on', async () => {
	const onresize = vi.fn();
	const onresizeend = vi.fn();
	await renderSplit({ panes: panesOf({ collapsible: true }, 'b'), onresize, onresizeend });
	const [from, to] = path(separators()[0], { x: 30 });

	await mouseDrag(from, to);
	expect(percentages()).toEqual([60, 40]);
	onresize.mockClear();

	await userEvent.keyboard('{ArrowRight}{End}{Enter}');

	expect(onresize).not.toHaveBeenCalled();
	expect(onresizeend).not.toHaveBeenCalled();
	expect(percentages()).toEqual([60, 40]);
	expect(rootElement()).toHaveAttribute('data-resizing');

	const further = { x: to.x + 30, y: to.y };

	await mouse('Dragged', further);
	expect(percentages()).toEqual([70, 30]);

	await mouse('Released', further);

	expect(onresizeend).toHaveBeenCalledOnce();
	expect(onresizeend.mock.lastCall![0].source).toBe('pointer');
	expect(rootElement()).not.toHaveAttribute('data-resizing');
});
