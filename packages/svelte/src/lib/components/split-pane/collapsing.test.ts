import { describe, expect, test } from 'vitest';
import {
	backSizes,
	closeBounds,
	collapsedIds,
	drag,
	nudge,
	openSizes,
	reach,
	remember,
	storedSizes,
	toggle,
	type Collapse,
	type Grip,
	type Layout
} from './collapsing.js';
import { distribute, initialSizes } from './sizing.js';

const ids = ['a', 'b', 'c'];

const sum = (sizes: readonly number[]) => sizes.reduce((total, size) => total + size, 0);

const rounded = (sizes: readonly number[]) => sizes.map((size) => Math.round(size * 1000) / 1000);

/** A layout of panes a, b and c, of which those in `shut` are collapsed. */
function layoutOf(sizes: number[], shut = '', back = sizes): Layout {
	return { sizes, closed: ids.slice(0, sizes.length).map((id) => shut.includes(id)), back };
}

/** The first separator of panes that can all collapse and are at least 20. */
function gripOf(start: Layout, change: Partial<Grip> = {}): Grip {
	return {
		start,
		index: 0,
		collapsible: start.sizes.map(() => true),
		bounds: { min: start.sizes.map(() => 20), max: start.sizes.map(() => 100) },
		...change
	};
}

/** What a fresh render makes of the sizes and the collapsed panes that a layout stores. */
function reload(layout: Layout): Layout {
	const stored = Object.fromEntries(ids.map((id, at) => [id, storedSizes(layout)[at]]));
	const asked = initialSizes(
		ids.map((id) => ({ id })),
		stored
	);

	return {
		sizes: openSizes(asked, layout.closed),
		closed: layout.closed,
		back: backSizes(ids, asked, layout.closed, stored)
	};
}

describe('drag', () => {
	const start = layoutOf([30, 30, 40]);

	test.each([
		[19, [49, 20, 31], ''],
		[20, [50, 20, 30], ''],
		[21, [60, 0, 40], 'b'],
		[45, [75, 0, 25], 'b'],
		[-21, [0, 60, 40], 'a'],
		[0, [30, 30, 40], '']
	])('by %d gives %j', (delta, sizes, shut) => {
		const layout = drag(gripOf(start), delta);

		expect(rounded(layout.sizes)).toEqual(sizes);
		expect(layout.closed).toEqual(layoutOf([1, 1, 1], shut).closed);
	});

	test.each([
		[9, [0, 60, 40], 'a'],
		[10, [20, 40, 40], ''],
		[35, [35, 25, 40], ''],
		[-30, [0, 60, 40], 'a']
	])('a collapsed pane dragged by %d gives %j', (delta, sizes, shut) => {
		const layout = drag(gripOf(layoutOf([0, 60, 40], 'a', [30, 60, 40])), delta);

		expect(rounded(layout.sizes)).toEqual(sizes);
		expect(layout.closed).toEqual(layoutOf([1, 1, 1], shut).closed);
	});

	test('a pane without a smallest size collapses only past 0', () => {
		const bounds = { min: [0, 0], max: [100, 100] };
		const grip = gripOf(layoutOf([30, 70]), { bounds });

		expect(drag(grip, -30).closed).toEqual([false, false]);
		expect(drag(grip, -31).closed).toEqual([true, false]);
	});

	test('a pane that is not collapsible stops at its smallest size', () => {
		const layout = drag(gripOf(start, { collapsible: [false, false, false] }), -100);

		expect(rounded(layout.sizes)).toEqual([20, 40, 40]);
	});
});

describe('toggle', () => {
	test('the pane across the separator takes the room and gives it back', () => {
		const closed = toggle(gripOf(layoutOf([25, 45, 30])), 0);

		expect(rounded(closed.sizes)).toEqual([0, 70, 30]);
		expect(rounded(toggle(gripOf(closed), 0).sizes)).toEqual([25, 45, 30]);
	});

	test('other panes give what the one across cannot', () => {
		const layout = toggle(gripOf(layoutOf([25, 0, 75], 'b', [25, 30, 75])), 1);

		expect(rounded(layout.sizes)).toEqual([20, 30, 50]);
	});

	test('the last open pane stays open', () => {
		const start = layoutOf([100, 0, 0], 'bc');

		expect(toggle(gripOf(start), 0)).toBe(start);
	});

	test('a pane opens when all of them are collapsed', () => {
		const layout = toggle(gripOf(layoutOf([0, 0, 0], 'abc', [30, 30, 40])), 0);

		expect(rounded(layout.sizes)).toEqual([100, 0, 0]);
	});

	test('a pane that had no size comes back with an equal share', () => {
		const bounds = { min: [0, 0], max: [100, 100] };
		const closed = toggle(gripOf(layoutOf([0, 100]), { bounds }), 0);

		expect(toggle(gripOf(closed, { bounds }), 0).sizes).toEqual([50, 50]);
	});
});

describe('opening gives the room back', () => {
	/** Panes of 25, 30 and 45, of which the middle one is at its largest. */
	const bounds = { min: [0, 0, 0], max: [100, 30, 100] };
	const start = layoutOf([25, 30, 45]);
	const grip = (layout: Layout, collapses: readonly Collapse[], index = 0) =>
		gripOf(layout, { bounds, index, memory: { ids, collapses } });

	/** Collapses a pane by the separator at `index` and remembers it. */
	function collapse(layout: Layout, collapses: readonly Collapse[], pane: number, index = 0) {
		const next = toggle(grip(layout, collapses, index), pane);

		return { layout: next, collapses: remember({ ids, collapses }, layout, next) };
	}

	test('opening a pane puts the sizes from before back, also with a neighbour at its max', () => {
		const shut = collapse(start, [], 0);

		expect(rounded(shut.layout.sizes)).toEqual([0, 30, 70]);
		expect(rounded(toggle(grip(shut.layout, shut.collapses), 0).sizes)).toEqual([25, 30, 45]);
		expect(rounded(toggle(grip(shut.layout, []), 0).sizes)).toEqual([25, 5, 70]);
	});

	test('panes collapsed one after the other open in reverse order', () => {
		const first = collapse(start, [], 0);
		const second = collapse(first.layout, first.collapses, 2, 1);
		const reopened = toggle(grip(second.layout, second.collapses, 1), 2);
		const again = remember({ ids, collapses: second.collapses }, second.layout, reopened);

		expect(rounded(reopened.sizes)).toEqual(rounded(first.layout.sizes));
		expect(rounded(toggle(grip(reopened, again), 0).sizes)).toEqual([25, 30, 45]);
	});

	test('sizes that changed in between, or another list of panes, keep the usual order', () => {
		const shut = collapse(start, [], 0);
		const moved = { ...shut.layout, sizes: [0, 25, 75] };

		expect(rounded(toggle(grip(moved, shut.collapses), 0).sizes)).toEqual([25, 0, 75]);
		expect(remember({ ids, collapses: shut.collapses }, shut.layout, moved)).toEqual([]);
	});

	test('another list of panes keeps the usual order', () => {
		const shut = collapse(start, [], 0);
		const other = { ids: ['x', 'y', 'z'], collapses: shut.collapses };

		expect(rounded(toggle(gripOf(shut.layout, { bounds, memory: other }), 0).sizes)).toEqual([
			25, 5, 70
		]);
		expect(remember(other, start, shut.layout)).toHaveLength(1);
		expect(remember(other, start, shut.layout)[0].ids).toEqual(other.ids);
	});

	test('a size the app wrote for the pane wins over what was remembered', () => {
		const two = { min: [0, 0], max: [100, 100] };
		const begin = layoutOf([40, 60]);
		const pair = ['a', 'b'];
		const shut = toggle(gripOf(begin, { bounds: two }), 0);
		const memory = { ids: pair, collapses: remember({ ids: pair, collapses: [] }, begin, shut) };
		const opened = (back: number[]) =>
			toggle(gripOf({ ...shut, back }, { bounds: two, memory }), 0).sizes;

		expect(rounded(shut.sizes)).toEqual([0, 100]);
		expect(rounded(opened([20, 80]))).toEqual([20, 80]);
		expect(rounded(opened([40, 60]))).toEqual([40, 60]);
	});

	test('what no longer leads to the layout is forgotten', () => {
		const first = collapse(start, [], 0);
		const second = collapse(first.layout, first.collapses, 2, 1);

		expect(first.collapses).toHaveLength(1);
		expect(second.collapses).toHaveLength(2);
		expect(collapse(start, second.collapses, 1).collapses).toHaveLength(1);
	});
});

describe('nudge', () => {
	test.each([
		['moves a pane that is above its smallest size', layoutOf([24, 76]), -5, [20, 80]],
		['collapses one at its smallest size', layoutOf([20, 80]), -5, [0, 100]],
		['opens the one it moves away from', layoutOf([0, 100], 'a', [35, 65]), 5, [35, 65]],
		['leaves a collapsed one', layoutOf([0, 100], 'a', [35, 65]), -5, [0, 100]]
	])('%s', (_name, start, delta, sizes) => {
		expect(rounded(nudge(gripOf(start), delta).sizes)).toEqual(sizes);
	});

	test('collapses the shrinking neighbour when the move changes nothing', () => {
		const bounds = { min: [20, 10], max: [70, 100] };
		const layout = nudge(gripOf(layoutOf([70, 30]), { bounds }), 5);

		expect(rounded(layout.sizes)).toEqual([100, 0]);
		expect(layout.closed).toEqual([false, true]);
	});
});

describe('stored sizes', () => {
	test.each([
		['one collapsed pane', layoutOf([0, 75, 25], 'a', [25, 0, 0]), [25, 56.25, 18.75]],
		['two collapsed panes', layoutOf([0, 100, 0], 'ac', [25, 0, 25]), [25, 50, 25]],
		['more than the room', layoutOf([0, 0, 100], 'ab', [40, 80, 0]), [40, 80, 33.333]]
	])('%s: a fresh render shows the same and opens at the same size', (_name, layout, stored) => {
		const fresh = reload(layout);

		expect(rounded(storedSizes(layout))).toEqual(stored);
		expect(rounded(fresh.sizes)).toEqual(rounded(layout.sizes));

		layout.closed.forEach((shut, at) => {
			if (shut) expect(fresh.back[at]).toBeCloseTo(layout.back[at]);
		});
	});

	test('sizes that do not add up as stored ones do are scaled, not read as they are', () => {
		const stored = { a: 50, b: 50, c: 50 };
		const closed = [true, false, false];

		expect(backSizes(ids, [50, 25, 25], closed, stored)).toEqual([50, 25, 25]);
	});

	test.each([
		['one collapsed pane', layoutOf([0, 75, 25], 'a', [25, 0, 0])],
		['all collapsed', layoutOf([0, 0, 0], 'abc', [30, 30, 40])],
		['much collapsed', layoutOf([0, 0, 100], 'ab', [60, 70, 0])],
		['none collapsed', layoutOf([20, 30, 50])]
	])('what is stored is read back as it is: %s', (_name, layout) => {
		const written = storedSizes(layout);
		const stored = JSON.parse(
			JSON.stringify(Object.fromEntries(ids.map((id, at) => [id, written[at]])))
		);
		const back = backSizes(ids, [1, 2, 3], layout.closed, stored);

		layout.closed.forEach((shut, at) => {
			if (shut) expect(back[at]).toBe(layout.back[at]);
			else expect(back[at]).toBe(written[at]);
		});
	});

	test('collapsed panes without stored sizes come back at their own sizes', () => {
		const closed = [true, true];

		expect(backSizes(['a', 'b'], [20, 80], closed)).toEqual([20, 80]);
		expect(backSizes(['a', 'b'], [25, 75], closed, { a: 1, b: 3 })).toEqual([25, 75]);
	});

	test('what a person left, and the app then collapsed entirely, is stored sizes', () => {
		const first = layoutOf([25, 30, 45], '', [25, 30, 45]);
		const next = toggle(gripOf(first), 0);
		const written = storedSizes({ ...next, closed: [true, true, true] });
		const stored = Object.fromEntries(ids.map((id, at) => [id, written[at]]));

		expect(sum(written)).toBeGreaterThanOrEqual(100);
		expect(backSizes(ids, [1, 1, 1], [true, true, true], stored)).toEqual([...written]);
	});

	test('unscaled sizes of the app are scaled before a pane comes back', () => {
		expect(backSizes(['a', 'b'], [25, 75], [true, false], { a: 200, b: 600 })[0]).toBe(25);
	});

	test('all panes collapsed give 0 and never NaN', () => {
		const closed = [true, true];

		expect(openSizes([40, 60], closed)).toEqual([0, 0]);
		expect(distribute([0, 0], closeBounds({ min: [20, 0], max: [100, 50] }, closed))).toEqual([
			0, 0
		]);
		expect(storedSizes(layoutOf([0, 0], 'ab', [40, 60]))).toEqual([40, 60]);
	});
});

test('open panes that cannot fill the room grow past their largest size', () => {
	const bounds = closeBounds({ min: [0, 0, 0], max: [20, 30, 100] }, [false, false, true]);

	expect(bounds.max).toEqual([70, 80, 0]);
	expect(sum(distribute([10, 90, 0], bounds))).toBe(100);
	expect(closeBounds({ min: [0, 0], max: [20, 30] }, [false, false]).max).toEqual([20, 30]);
});

test('reach goes down to 0 for a collapsible pane and up to where its neighbour is collapsed', () => {
	expect(reach(gripOf(layoutOf([30, 30, 40])))).toEqual({ min: 0, max: 80 });
	expect(reach(gripOf(layoutOf([0, 60, 40], 'a')))).toEqual({ min: 0, max: 80 });
	expect(reach(gripOf(layoutOf([30, 70]), { collapsible: [false, true] }))).toEqual({
		min: 20,
		max: 100
	});
});

test('the list of collapsed panes keeps the entries that have no effect', () => {
	const panes = [...ids, 'fixed'].map((id) => ({ id, collapsible: id !== 'fixed' }));
	const layout = { ...layoutOf([1, 0, 0], 'bc'), closed: [false, true, true, false] };

	expect(collapsedIds(panes, layout, ['gone', 'fixed', 'a', 'c'])).toEqual([
		'gone',
		'fixed',
		'c',
		'b'
	]);
});
