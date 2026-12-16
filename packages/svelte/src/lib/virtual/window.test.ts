import { describe, expect, test } from 'vitest';
import type { VirtualItem } from '../components/data-view/virtual-types.js';
import { createWindow, emptyVirtualWindow, finiteGap, pinIndex } from './window.js';

function item(index: number, size = 10, gap = 0): VirtualItem {
	const start = index * (size + gap);

	return {
		key: `k${index}`,
		index,
		start,
		end: start + size,
		size
	};
}

describe('pinIndex', () => {
	test('keeps the range when nothing is pinned or the pin is invalid', () => {
		expect(pinIndex([2, 3], undefined, 10)).toEqual([2, 3]);
		expect(pinIndex([2, 3], -1, 10)).toEqual([2, 3]);
		expect(pinIndex([2, 3], 10, 10)).toEqual([2, 3]);
		expect(pinIndex([2, 3], 1.5, 10)).toEqual([2, 3]);
	});

	test('keeps the range when the pin and its neighbours are already inside it', () => {
		expect(pinIndex([2, 3, 4], 3, 10)).toEqual([2, 3, 4]);
	});

	test('adds the neighbours of a pin at the edge of the range', () => {
		expect(pinIndex([2, 3, 4], 4, 10)).toEqual([2, 3, 4, 5]);
		expect(pinIndex([2, 3, 4], 2, 10)).toEqual([1, 2, 3, 4]);
	});

	test('adds a pin with its neighbours before or after the range in order', () => {
		expect(pinIndex([5, 6], 1, 10)).toEqual([0, 1, 2, 5, 6]);
		expect(pinIndex([4, 5], 9, 10)).toEqual([4, 5, 8, 9]);
	});

	test('pins into an empty range only what the count allows', () => {
		expect(pinIndex([], 0, 1)).toEqual([0]);
		expect(pinIndex([], 0, 2)).toEqual([0, 1]);
		expect(pinIndex([], 0, 0)).toEqual([]);
	});
});

describe('createWindow', () => {
	test('is empty without items and keeps a clamped total', () => {
		expect(createWindow([], 0, 0, 4)).toEqual(emptyVirtualWindow);
		expect(createWindow([], -5, 0, 4).totalSize).toBe(0);
	});

	test('sizes the spacers around a contiguous range', () => {
		const window = createWindow([item(5), item(6)], 1000, 100, 0);

		expect(window.before).toBe(50);
		expect(window.after).toBe(1000 - 70);
		expect(window.between).toBe(0);
		expect(window.betweenAfter).toBe(-1);
	});

	test('gives up the gap shared with a neighbour, but not at the ends', () => {
		const middle = createWindow([item(5, 10, 4)], 1400, 100, 4);

		expect(middle.before).toBe(70 - 4);
		expect(middle.after).toBe(1400 - 80 - 4);

		const whole = createWindow([item(0, 10, 4), item(1, 10, 4)], 24, 2, 4);

		expect(whole.before).toBe(0);
		expect(whole.after).toBe(0);
	});

	test('has a spacer wherever rows are omitted, even when they have no height', () => {
		const middle = createWindow([item(1, 10, 4)], 10 + 4 + 10 + 4 + 10, 3, 4);

		expect(middle.before).toBe(10);
		expect(middle.hasBefore).toBe(true);
		expect(middle.hasAfter).toBe(true);

		const flat = createWindow([item(1, 0, 4)], 8, 3, 4);

		expect(flat.before).toBe(0);
		expect(flat.hasBefore).toBe(true);
		expect(flat.after).toBe(0);
		expect(flat.hasAfter).toBe(true);
	});

	test('has no spacer where no rows are omitted', () => {
		const whole = createWindow([item(0), item(1)], 20, 2, 0);

		expect(whole.hasBefore).toBe(false);
		expect(whole.hasAfter).toBe(false);
	});

	test('never returns a negative spacer when the list shrinks below the range', () => {
		const window = createWindow([item(5), item(6)], 20, 7, 0);

		expect(window.before).toBe(50);
		expect(window.after).toBe(0);
	});

	test('sizes the between spacer around a pinned item', () => {
		const window = createWindow([item(0), item(1), item(40)], 1000, 100, 0);

		expect(window.betweenAfter).toBe(1);
		expect(window.between).toBe(400 - 20);
		expect(window.before).toBe(0);
		expect(window.after).toBe(1000 - 410);
	});

	test('takes two gaps from the between spacer', () => {
		const window = createWindow([item(0, 10, 4), item(40, 10, 4)], 1400, 100, 4);

		expect(window.between).toBe(560 - 10 - 8);
	});

	test('has a between spacer for a single omitted row without height', () => {
		const apart = { ...item(2, 10, 4), start: 18, end: 28 };
		const window = createWindow([item(0, 10, 4), apart], 28, 3, 4);

		expect(window.betweenAfter).toBe(0);
		expect(window.between).toBe(0);
	});

	test('has no between spacer when the pinned item touches the range', () => {
		const window = createWindow([item(3), item(4), item(5)], 1000, 100, 0);

		expect(window.between).toBe(0);
		expect(window.betweenAfter).toBe(-1);
	});
});

describe('finiteGap', () => {
	test('falls back to zero for missing, negative and non-finite values', () => {
		expect(finiteGap(undefined)).toBe(0);
		expect(finiteGap(-3)).toBe(0);
		expect(finiteGap(Number.NaN)).toBe(0);
		expect(finiteGap(Infinity)).toBe(0);
		expect(finiteGap(8)).toBe(8);
	});
});
