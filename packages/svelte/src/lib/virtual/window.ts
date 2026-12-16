import type { VirtualItem, VirtualWindow } from '../components/data-view/virtual-types.js';

/** A window with nothing to render. */
export const emptyVirtualWindow: VirtualWindow = {
	items: [],
	totalSize: 0,
	hasBefore: false,
	before: 0,
	between: 0,
	betweenAfter: -1,
	hasAfter: false,
	after: 0
};

/**
 * Turns a gap setting into a usable one: finite and not negative, otherwise zero.
 *
 * @param value - The gap as configured or measured.
 * @returns The gap to lay out with.
 */
export function finiteGap(value: number | undefined): number {
	return Number.isFinite(value) ? Math.max(0, value ?? 0) : 0;
}

/**
 * Adds a pinned index and the indexes on either side of it to an extracted range, so a focused item
 * is never unmounted and focus can always move on to the item before or after it, whatever the
 * overscan and wherever the range is.
 *
 * @param indexes - The indexes the range extractor chose, in ascending order.
 * @param pinned - The index to keep, or `undefined` or a value outside `0..count - 1` for none.
 * @param count - The number of entries in the collection.
 * @returns The indexes in ascending order, with the pinned one and its neighbours included.
 */
export function pinIndex(
	indexes: readonly number[],
	pinned: number | undefined,
	count: number
): number[] {
	if (pinned === undefined || !Number.isInteger(pinned) || pinned < 0 || pinned >= count) {
		return [...indexes];
	}

	const kept = [pinned - 1, pinned, pinned + 1].filter((index) => index >= 0 && index < count);

	return [...new Set([...indexes, ...kept])].sort((a, b) => a - b);
}

/**
 * Builds the window for a list of items: the spacer sizes before, between and after them.
 *
 * Spacers sit in a container that lays out its children with `gap`, so each one gives up the gap
 * it shares with a neighbouring item. The `between` spacer covers the first break in the indexes,
 * which is where a pinned item sits apart from the range around the viewport.
 *
 * @param items - The items to render, in ascending index order.
 * @param totalSize - The size of all entries together, gaps included.
 * @param count - The number of entries in the collection.
 * @param gap - The gap between neighbouring entries.
 * @returns The window to render.
 */
export function createWindow(
	items: readonly VirtualItem[],
	totalSize: number,
	count: number,
	gap: number
): VirtualWindow {
	const first = items[0];
	const last = items.at(-1);

	if (!first || !last) return { ...emptyVirtualWindow, totalSize: Math.max(0, totalSize) };

	const leadingGap = first.index > 0 ? gap : 0;
	const trailingGap = last.index < count - 1 ? gap : 0;
	const betweenAfter = items.findIndex(
		(item, position) => position < items.length - 1 && items[position + 1].index > item.index + 1
	);
	const next = betweenAfter < 0 ? undefined : items[betweenAfter + 1];

	return {
		items,
		totalSize,
		hasBefore: first.index > 0,
		before: Math.max(0, first.start - leadingGap),
		between: next ? Math.max(0, next.start - items[betweenAfter].end - 2 * gap) : 0,
		betweenAfter,
		hasAfter: last.index < count - 1,
		after: Math.max(0, totalSize - last.end - trailingGap)
	};
}
