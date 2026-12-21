import { describe, expect, test } from 'vitest';
import {
	distribute,
	initialSizes,
	keepSizes,
	moveSeparator,
	parseLimit,
	readLimits,
	resolveBounds,
	scaleTo100,
	validateSize,
	validateStep,
	type Bounds
} from './sizing.js';

const free = (count: number): Bounds => ({
	min: Array<number>(count).fill(0),
	max: Array<number>(count).fill(100)
});

const bounds = (min: number[], max: number[]): Bounds => ({ min, max });

describe('initialSizes', () => {
	test('panes without a size share the rest equally', () => {
		expect(initialSizes([{ id: 'a', size: 40 }, { id: 'b' }, { id: 'c' }])).toEqual([40, 30, 30]);
	});

	test('no sizes at all gives equal shares', () => {
		expect(initialSizes([{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }])).toEqual([
			25, 25, 25, 25
		]);
	});

	test('stored sizes win over the panes own sizes', () => {
		const panes = [
			{ id: 'a', size: 50 },
			{ id: 'b', size: 50 }
		];

		expect(initialSizes(panes, { a: 30, b: 70 })).toEqual([30, 70]);
	});

	test('stored entries for unknown panes are ignored and missing ones take the pane size', () => {
		const panes = [{ id: 'a', size: 20 }, { id: 'b' }];

		expect(initialSizes(panes, { gone: 90 })).toEqual([20, 80]);
		expect(initialSizes(panes, { a: 60 })).toEqual([60, 40]);
	});

	test('sizes that do not add up to 100 are scaled', () => {
		expect(
			initialSizes([
				{ id: 'a', size: 30 },
				{ id: 'b', size: 30 }
			])
		).toEqual([50, 50]);
	});

	test('a pane without a size among sizes that fill 100 gets an equal share', () => {
		expect(initialSizes([{ id: 'a', size: 20 }, { id: 'b', size: 80 }, { id: 'c' }])).toEqual([
			expect.closeTo(40 / 3),
			expect.closeTo(160 / 3),
			expect.closeTo(100 / 3)
		]);
	});

	test('a size that is given but bad throws, in stored too', () => {
		expect(() => initialSizes([{ id: 'a' }], { a: Number.NaN })).toThrow(/^SplitPane: size/);
	});

	test('an empty list gives no sizes', () => {
		expect(initialSizes([])).toEqual([]);
	});

	test('does not mutate or read inherited members of stored', () => {
		const stored = {};

		expect(initialSizes([{ id: 'toString' }, { id: 'b' }], stored)).toEqual([50, 50]);
		expect(stored).toEqual({});
	});

	test('stored sizes that fill 100 are kept, and the other panes get their own size', () => {
		const panes = [{ id: 'a' }, { id: 'b' }, { id: 'c', size: 20 }];
		const stored = { a: 50, b: 50 };

		expect(initialSizes(panes, stored)).toEqual([40, 40, 20]);
		expect(initialSizes([...panes.slice(0, 2), { id: 'c' }], stored)).toEqual([
			expect.closeTo(100 / 3),
			expect.closeTo(100 / 3),
			expect.closeTo(100 / 3)
		]);
	});

	test('agrees with keepSizes for the same panes and stored sizes', () => {
		const panes = [{ id: 'a' }, { id: 'b' }, { id: 'c', size: 20 }];
		const stored = { a: 50, b: 50 };

		expect(initialSizes(panes, stored)).toEqual(keepSizes(panes, stored, stored));
	});

	test('agrees with keepSizes when stored fills 100 with a pane that is not there', () => {
		const panes = [{ id: 'a' }, { id: 'b' }, { id: 'd' }];
		const stored = { a: 20, b: 40, c: 40 };

		expect(initialSizes(panes, stored)).toEqual([
			expect.closeTo(200 / 9),
			expect.closeTo(400 / 9),
			expect.closeTo(100 / 3)
		]);
		expect(initialSizes(panes, stored)).toEqual(keepSizes(panes, { a: 20, b: 40 }, stored));
	});

	test('agrees with keepSizes when no stored pane is there, and a partial record leaves the rest', () => {
		const stored = { x: 50, y: 50 };

		expect(initialSizes([{ id: 'a' }, { id: 'b' }], stored)).toEqual([50, 50]);
		expect(keepSizes([{ id: 'a' }, { id: 'b' }], stored, stored)).toEqual([50, 50]);
		expect(initialSizes([{ id: 'a' }, { id: 'b' }, { id: 'c' }], { a: 30 })).toEqual([30, 35, 35]);
	});
});

describe('keepSizes', () => {
	const previous = { a: 20, b: 30, c: 50 };

	test('panes that stay keep their proportions, in any order', () => {
		expect(keepSizes([{ id: 'b' }, { id: 'a', size: 90 }], previous)).toEqual([60, 40]);
	});

	test('a new pane gets the size given for it, else an equal share', () => {
		const panes = [{ id: 'a' }, { id: 'n', size: 50 }, { id: 'b' }];

		expect(keepSizes(panes, previous)).toEqual([20, 50, 30]);
		expect(keepSizes(panes, previous, { n: 75 })).toEqual([10, 75, 15]);
		expect(keepSizes([{ id: 'a' }, { id: 'n' }], previous)).toEqual([50, 50]);
	});

	test('new panes that ask for everything leave room for the others', () => {
		expect(keepSizes([{ id: 'a' }, { id: 'n', size: 100 }], previous)).toEqual([50, 50]);
	});

	test('starts over from stored when it has an entry for a new pane and each pane that stays, as initialSizes does', () => {
		const panes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
		const stored = { a: 60, b: 40, c: 20 };

		expect(keepSizes(panes, { a: 60, b: 40 }, stored)).toEqual(initialSizes(panes, stored));
	});

	test('starts over when no pane stays, and an empty list stays empty', () => {
		expect(keepSizes([{ id: 'x', size: 30 }, { id: 'y' }], previous)).toEqual([30, 70]);
		expect(keepSizes([], previous)).toEqual([]);
	});
});

describe('scaleTo100', () => {
	test('keeps the proportions', () => {
		expect(scaleTo100([1, 3])).toEqual([25, 75]);
	});

	test('zeros become equal shares', () => {
		expect(scaleTo100([0, 0, 0, 0])).toEqual([25, 25, 25, 25]);
	});
});

describe('limits', () => {
	test('reads percentages and pixels', () => {
		expect(parseLimit(20, 'min', 'a')).toEqual({ unit: 'percent', value: 20 });
		expect(parseLimit('200px', 'min', 'a')).toEqual({ unit: 'px', value: 200 });
		expect(parseLimit('12.5px', 'max', 'a')).toEqual({ unit: 'px', value: 12.5 });
		expect(parseLimit(undefined, 'max', 'a')).toBeUndefined();
	});

	test('percentages become shares of the measured room', () => {
		const limits = readLimits([
			{ id: 'a', min: 20, max: '600px' },
			{ id: 'b', min: '200px' }
		]);

		expect(resolveBounds(limits, 1000)).toEqual({ min: [20, 20], max: [60, 100] });
	});

	test('pixel limits count as 0 and 100 before the room is measured', () => {
		const limits = readLimits([{ id: 'a', min: '200px', max: '600px' }]);

		expect(resolveBounds(limits, undefined)).toEqual({ min: [0], max: [100] });
		expect(resolveBounds(limits, 0)).toEqual({ min: [0], max: [100] });
	});

	test.each([
		['a size that is not finite', () => validateSize(Number.NaN, 'a'), /^SplitPane: size/],
		['a negative size', () => validateSize(-1, 'a'), /^SplitPane: size/],
		['an infinite size', () => validateSize(Infinity, 'a'), /^SplitPane: size/],
		['a step of 0', () => validateStep(0), /^SplitPane: step/],
		['a negative step', () => validateStep(-5), /^SplitPane: step/],
		['a step that is not finite', () => validateStep(Infinity), /^SplitPane: step/],
		['a percentage above 100', () => parseLimit(101, 'max', 'a'), /^SplitPane: max/],
		['a negative percentage', () => parseLimit(-1, 'min', 'a'), /^SplitPane: min/],
		['a percentage that is NaN', () => parseLimit(Number.NaN, 'min', 'a'), /^SplitPane: min/],
		[
			'a pixel limit that does not parse',
			() => parseLimit('wide' as '1px', 'min', 'a'),
			/^SplitPane: min/
		],
		[
			'a pixel limit without a number',
			() => parseLimit('px' as '1px', 'min', 'a'),
			/^SplitPane: min/
		],
		[
			'min above max in percent',
			() => readLimits([{ id: 'a', min: 60, max: 40 }]),
			/^SplitPane: min \(60\)/
		],
		[
			'min above max in pixels',
			() => readLimits([{ id: 'a', min: '300px', max: '200px' }]),
			/^SplitPane: min \(300px\)/
		],
		[
			'percentage minimums above 100',
			() =>
				readLimits([
					{ id: 'a', min: 60 },
					{ id: 'b', min: 50 }
				]),
			/^SplitPane: the percentage minimums/
		]
	])('throws a RangeError for %s', (_name, run, message) => {
		expect(run).toThrow(RangeError);
		expect(run).toThrow(message);
	});

	test.each([
		['six equal minimums', Array<number>(6).fill(100 / 6)],
		['seven equal minimums', Array<number>(7).fill(100 / 7)],
		['nine equal minimums', Array<number>(9).fill(100 / 9)],
		['eleven equal minimums', Array<number>(11).fill(100 / 11)],
		['28.6, 35.7 and 35.7', [28.6, 35.7, 35.7]]
	])('accepts %s that add up to 100 but for rounding', (_name, minimums) => {
		const panes = minimums.map((min, at) => ({ id: String(at), min }));

		expect(() => readLimits(panes)).not.toThrow();
	});

	test('accepts valid input, mixed units and minimums that add up to exactly 100', () => {
		expect(() =>
			readLimits([
				{ id: 'a', min: 50 },
				{ id: 'b', min: 50 }
			])
		).not.toThrow();
		expect(() => readLimits([{ id: 'a', min: '900px', max: 50 }])).not.toThrow();
		expect(validateStep(5)).toBe(5);
		expect(validateSize(undefined, 'a')).toBeUndefined();
	});
});

describe('distribute', () => {
	test('leaves sizes within their limits alone', () => {
		expect(distribute([30, 70], free(2))).toEqual([30, 70]);
	});

	test('a pane held at its min gives the difference to the others in proportion', () => {
		const result = distribute([10, 30, 60], bounds([30, 0, 0], [100, 100, 100]));

		expect(result[0]).toBe(30);
		expect(result[1]).toBeCloseTo(70 / 3);
		expect(result[2]).toBeCloseTo(140 / 3);
	});

	test('a pane held at its max hands the surplus to the others', () => {
		expect(distribute([70, 30], bounds([0, 0], [50, 100]))).toEqual([50, 50]);
	});

	test('freezes in rounds when holding one pane pushes another over its limit', () => {
		const result = distribute([10, 30, 60], bounds([40, 0, 0], [100, 100, 35]));

		expect(result).toEqual([40, 25, 35]);
	});

	test('when limits cannot all hold, min wins and the total goes above 100', () => {
		const result = distribute([50, 50], bounds([70, 70], [100, 100]));

		expect(result).toEqual([70, 70]);
	});

	test('when max limits cannot fill the room the panes stay at max', () => {
		expect(distribute([50, 50], bounds([0, 0], [20, 20]))).toEqual([20, 20]);
	});

	test('a pane of size 0 takes the room that no other pane may take', () => {
		expect(distribute([0, 100], bounds([0, 0], [100, 40]))).toEqual([60, 40]);
		expect(distribute([0, 100, 0], bounds([0, 0, 0], [100, 40, 100]))).toEqual([30, 40, 30]);
		expect(distribute([0, 100], free(2))).toEqual([0, 100]);
	});

	test('sizes below the smallest weight share what is left equally, as the CSS does', () => {
		const result = distribute([0, 0.0001, 99.9999], bounds([0, 0, 0], [100, 100, 50]));

		expect(result[0]).toBeCloseTo(25);
		expect(result[1]).toBeCloseTo(25);
		expect(result[2]).toBe(50);
	});

	test('sizes that fit their limits stay as they are, a pane of 0 included', () => {
		expect(distribute([0, 0.00005, 99.99995], free(3))).toEqual([0, 0.00005, 99.99995]);
		expect(distribute([0, 100], bounds([0, 0], [100, 100]))).toEqual([0, 100]);
	});

	test('min wins over a lower max', () => {
		expect(distribute([50, 50], bounds([60, 0], [30, 100]))).toEqual([60, 40]);
	});

	test('an empty list stays empty', () => {
		expect(distribute([], free(0))).toEqual([]);
	});
});

describe('moveSeparator', () => {
	test('moves a separator of two panes in both directions', () => {
		expect(moveSeparator([50, 50], free(2), 0, 10)).toEqual([60, 40]);
		expect(moveSeparator([50, 50], free(2), 0, -10)).toEqual([40, 60]);
	});

	test('stops at the limits of two panes', () => {
		const limits = bounds([20, 30], [70, 100]);

		expect(moveSeparator([50, 50], limits, 0, 100)).toEqual([70, 30]);
		expect(moveSeparator([50, 50], limits, 0, -100)).toEqual([20, 80]);
	});

	test('Infinity goes as far as the limits allow', () => {
		expect(moveSeparator([50, 50], free(2), 0, Infinity)).toEqual([100, 0]);
		expect(moveSeparator([50, 50], free(2), 0, -Infinity)).toEqual([0, 100]);
	});

	test('three panes: the nearest pane gives way first, then the next beyond it', () => {
		const limits = bounds([0, 10, 0], [100, 100, 100]);

		expect(moveSeparator([30, 30, 40], limits, 0, 15)).toEqual([45, 15, 40]);
		expect(moveSeparator([30, 30, 40], limits, 0, 30)).toEqual([60, 10, 30]);
	});

	test('three panes moving left pushes past a pane at its min', () => {
		const limits = bounds([0, 20, 0], [100, 100, 100]);

		expect(moveSeparator([40, 30, 30], limits, 1, -40)).toEqual([10, 20, 70]);
	});

	test('the growing side passes on to the next pane when one is at its max', () => {
		const limits = bounds([0, 0, 0], [100, 40, 100]);

		expect(moveSeparator([20, 40, 40], limits, 1, 20)).toEqual([40, 40, 20]);
	});

	test('four panes: a push takes from each pane beyond up to its min and no further', () => {
		const limits = bounds([0, 20, 20, 0], [100, 100, 100, 100]);
		const start = [25, 25, 25, 25];

		expect(moveSeparator(start, limits, 0, 10)).toEqual([35, 20, 20, 25]);
		expect(moveSeparator(start, limits, 0, 100)).toEqual([60, 20, 20, 0]);
		expect(moveSeparator(start, limits, 2, -100)).toEqual([0, 20, 20, 60]);
	});

	test('moving back within one drag puts every pane back, because it computes from the start', () => {
		const limits = bounds([0, 10, 10, 0], [100, 100, 100, 100]);
		const start = [25, 25, 25, 25];
		const pushed = moveSeparator(start, limits, 0, 45);

		expect(pushed).toEqual([70, 10, 10, 10]);
		expect(moveSeparator(start, limits, 0, 0)).toEqual(start);
		expect(moveSeparator(start, limits, 0, 10)).toEqual([35, 15, 25, 25]);
		expect(moveSeparator(start, limits, 0, -20)).toEqual([5, 45, 25, 25]);
	});

	test('the total never changes', () => {
		const limits = bounds([5, 10, 15, 0], [60, 70, 80, 90]);
		const moved = moveSeparator([20, 30, 30, 20], limits, 1, 37);

		expect(moved.reduce((sum, size) => sum + size, 0)).toBeCloseTo(100);
	});

	test('does not move when a side has no room, and does not mutate the input', () => {
		const start = [20, 80];

		expect(moveSeparator(start, bounds([20, 0], [100, 100]), 0, -5)).toEqual([20, 80]);
		expect(moveSeparator(start, bounds([0, 0], [20, 100]), 0, 5)).toEqual([20, 80]);
		expect(start).toEqual([20, 80]);
	});

	test('ignores a separator that does not exist and a delta of 0 or NaN', () => {
		expect(moveSeparator([50, 50], free(2), 1, 10)).toEqual([50, 50]);
		expect(moveSeparator([50, 50], free(2), -1, 10)).toEqual([50, 50]);
		expect(moveSeparator([50, 50], free(2), 0, 0)).toEqual([50, 50]);
		expect(moveSeparator([50, 50], free(2), 0, Number.NaN)).toEqual([50, 50]);
	});
});
