import { expect, test } from 'vitest';
import { columnsOf, itemsOfRows, rowsOf } from './grid-rows.js';

const indexes = [0, 1, 2, 3, 4, 5, 6, 7];

test.each([
	['whole rows', [3, 0], 3, [0, 1, 2, 3, 4, 5]],
	['a last row that is not full', [6], 3, [6, 7]],
	['rows that overlap, each item once', [0, 2], 3, [0, 1, 2, 3, 4]],
	['no rows', [], 3, []]
])('gives the items of %s in order', (_, starts, columns, items) => {
	expect(itemsOfRows(starts, columns, indexes)).toEqual(items);
});

test.each([
	['display: grid; width: 300px; grid-template-columns: repeat(auto-fill, 100px)', 3],
	['display: grid; width: 300px; grid-template-columns: [start] 1fr [a b] 1fr [end]', 2],
	['display: flex; width: 300px', 1],
	['display: none; grid-template-columns: 1fr 1fr', undefined]
])('counts the columns of "%s"', (style, columns) => {
	const list = document.createElement('div');

	list.style.cssText = style;
	document.body.append(list);

	expect(columnsOf(list)).toBe(columns);

	list.remove();
});

test.each([
	['a list', 1, 5, ['a', 'b', 'c', 'd', 'e', 'f', 'g'], 5],
	['a grid', 3, 4, ['a', 'd', 'g'], 1],
	['a grid without a pinned item', 3, undefined, ['a', 'd', 'g'], undefined]
])('makes the rows of %s', (_, columns, pinned, keys, pinnedIndex) => {
	expect(rowsOf(['a', 'b', 'c', 'd', 'e', 'f', 'g'], columns, pinned)).toEqual({
		keys,
		pinnedIndex
	});
});
