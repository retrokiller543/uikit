import type { CollectionKey } from '@tosic/uikit-core/collection';

/** One virtualized item with its position along the scroll axis. */
export type VirtualItem = {
	/** Stable key of the entry the item shows. */
	key: CollectionKey;
	/** Index of the entry in the collection. */
	index: number;
	/** Offset of the item's start from the start of the scrollable content. */
	start: number;
	/** Offset of the item's end from the start of the scrollable content. */
	end: number;
	/** Measured or estimated size of the item. */
	size: number;
	/** Gap that follows the item; zero for the last entry. */
	gapAfter: number;
};

/** The rendered slice of a virtual collection and the spacers that stand in for the rest. */
export type VirtualWindow = {
	/** Items to render, in index order. A pinned item may sit apart from the rest. */
	items: readonly VirtualItem[];
	/** Size of all entries together, gaps included. */
	totalSize: number;
	/** Size of the spacer before the first item. */
	before: number;
	/** Size of the spacer between a pinned item and the range before it; zero when contiguous. */
	between: number;
	/** Position in `items` after which the `between` spacer goes, or -1 when there is none. */
	betweenAfter: number;
	/** Size of the spacer after the last item. */
	after: number;
};

/** A window with nothing to render. */
export const emptyVirtualWindow: VirtualWindow = {
	items: [],
	totalSize: 0,
	before: 0,
	between: 0,
	betweenAfter: -1,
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
 * Adds a pinned index to an extracted range so a focused item is never unmounted.
 *
 * @param indexes - The indexes the range extractor chose, in ascending order.
 * @param pinned - The index to keep, or `undefined` or a value outside `0..count - 1` for none.
 * @param count - The number of entries in the collection.
 * @returns The indexes in ascending order, with the pinned one included.
 */
export function pinIndex(
	indexes: readonly number[],
	pinned: number | undefined,
	count: number
): number[] {
	if (pinned === undefined || !Number.isInteger(pinned) || pinned < 0 || pinned >= count) {
		return [...indexes];
	}

	return indexes.includes(pinned) ? [...indexes] : [...indexes, pinned].sort((a, b) => a - b);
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
		before: Math.max(0, first.start - leadingGap),
		between: next ? Math.max(0, next.start - items[betweenAfter].end - 2 * gap) : 0,
		betweenAfter,
		after: Math.max(0, totalSize - last.end - trailingGap)
	};
}
