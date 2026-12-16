import type { Attachment } from 'svelte/attachments';
import type { Readable } from 'svelte/store';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { DataViewLayout } from './types.js';

/** One virtualized row with its position along the scroll axis: an item in a list, a row in a grid. */
export type VirtualItem = {
	/** Stable key of the row. */
	key: CollectionKey;
	/** Index of the row among all loaded rows. */
	index: number;
	/** Offset of the row's start from the start of the scrollable content. */
	start: number;
	/** Offset of the row's end from the start of the scrollable content. */
	end: number;
	/** Measured or estimated size of the row. */
	size: number;
};

/** The rendered slice of a virtual collection and the spacers that stand in for the rest. */
export type VirtualWindow = {
	/** Rows to render, in index order. A pinned row may sit apart from the rest. */
	items: readonly VirtualItem[];
	/** Size of all rows together, gaps included. */
	totalSize: number;
	/** Whether rows are omitted before the first rendered row, so a spacer stands in for them. */
	hasBefore: boolean;
	/** Size of the spacer before the first rendered row; the spacer is there even at zero. */
	before: number;
	/** Size of the spacer between a pinned row and the range next to it; there is one wherever `betweenAfter` is not -1, even at zero. */
	between: number;
	/** Position in `items` after which the `between` spacer goes, or -1 when there is none. */
	betweenAfter: number;
	/** Whether rows are omitted after the last rendered row, so a spacer stands in for them. */
	hasAfter: boolean;
	/** Size of the spacer after the last rendered row; the spacer is there even at zero. */
	after: number;
};

/** Where a spacer stands: before the items, in the gap left by a kept item, or after the items. */
export type DataViewSpacerPosition = 'before' | 'between' | 'after';

/** The rows a {@link DataViewVirtualizerBinding} virtualizes. */
export type VirtualRows = {
	/**
	 * The unique key of every loaded row, in order: the item keys in a list, the key of each row's
	 * first item in a grid. Pass a new array when the rows change, and the same one when they do not:
	 * the layout is only computed again for a new array.
	 */
	keys: readonly CollectionKey[];
	/**
	 * Index of a row to keep rendered wherever the range is, such as the one holding focus. The rows
	 * next to it are kept too, so focus can move on to them by keyboard.
	 */
	pinnedIndex?: number;
};

/** A live connection between a virtualizer and one rendered list or grid. */
export type DataViewVirtualizerBinding = {
	/** The rows to render and the spacers around them. */
	readonly window: Readable<VirtualWindow>;
	/**
	 * Attach to the scrolling list element. The window is up to date when it returns, so attaching
	 * right after `bind` gives the first range before anything renders.
	 */
	readonly root: Attachment<HTMLElement>;
	/**
	 * Measures the row at an index. Attach to the list item, or to every item of a grid row: the row
	 * is as tall as its tallest item. The same attachment is returned for an index while it is
	 * attached.
	 */
	measure(index: number): Attachment<HTMLElement>;
	/** Replaces the rows or the pinned row. Measured sizes are kept by key. */
	update(rows: VirtualRows): void;
	/** Releases every listener and observer and frees the virtualizer. Safe to call again. */
	destroy(): void;
};

/**
 * Limits what a DataView renders to the part in view. Create one with `createVirtualizer` from
 * `@tosic/uikit-svelte/virtual`.
 */
export type DataViewVirtualizer = {
	/** The view virtualizes when it holds more loaded items than this. */
	readonly threshold: number;
	/** Whether a range is known without a browser, so the server can render it. */
	readonly hasInitialRange: boolean;
	/**
	 * Connects the virtualizer to a view until the binding is destroyed. Sizes belong to one layout,
	 * so destroy the binding and bind again when the layout switches.
	 *
	 * @throws CollectionError `virtualizer-bound` while another binding is live.
	 */
	bind(layout: DataViewLayout, rows: VirtualRows): DataViewVirtualizerBinding;
};
