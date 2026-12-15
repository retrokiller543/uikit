import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { VirtualRows } from './virtual-types.js';

/**
 * Reads how many columns the browser laid a list element out in, whatever its theme or width made of
 * the grid's tracks. An element without a box has no resolved tracks, so it gives `undefined`.
 *
 * @param list - The grid element.
 * @returns The number of columns, at least 1, or `undefined` while the element is hidden.
 */
export function columnsOf(list: HTMLElement): number | undefined {
	if (list.clientWidth === 0) return undefined;

	const tracks = getComputedStyle(list).gridTemplateColumns.replace(/\[.*?\]/g, '');

	return tracks.trim().split(/\s+/).length;
}

/**
 * The items of some rows of a grid, each once and in order. Rows can overlap or be out of order when
 * the items changed after the rows were made.
 *
 * @param starts - The index of the first item of every row.
 * @param columns - The number of items in a row.
 * @param indexes - The indexes of all items, in order.
 * @returns The indexes of the items in the rows.
 */
export function itemsOfRows(
	starts: readonly number[],
	columns: number,
	indexes: readonly number[]
): number[] {
	const items = new Set(starts.flatMap((start) => indexes.slice(start, start + columns)));

	return [...items].sort((a, b) => a - b);
}

/**
 * The rows of a grid for a virtualizer: the key of every `columns`-th item, and the row that holds
 * one pinned item.
 *
 * @param keys - The key of every item, in order.
 * @param columns - The number of items in a row.
 * @param pinnedIndex - The index of the item to keep rendered, if any.
 * @returns The rows, with the row of the pinned item.
 */
export function rowsOf(
	keys: readonly CollectionKey[],
	columns: number,
	pinnedIndex: number | undefined
): VirtualRows {
	return {
		keys: keys.filter((_, index) => index % columns === 0),
		pinnedIndex: pinnedIndex === undefined ? undefined : Math.floor(pinnedIndex / columns)
	};
}
