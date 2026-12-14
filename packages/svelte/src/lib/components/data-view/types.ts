import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { ReorderIntent } from '../../attachments/sortable/types.js';
import type { Collection, CollectionStatus } from '../../collection/types.js';
import type { AccessibleName } from '../../utils/index.js';

/** How a {@link DataView} lays its items out: one per line, or wrapped into a grid. */
export type DataViewLayout = 'list' | 'grid';

/** What a {@link DataView} tells about an item to its snippets and `itemAttributes`. */
export type DataViewItemContext = {
	/** The key of the item. */
	key: CollectionKey;
	/** The zero-based position of the item on the shown page. */
	index: number;
	/** The number of items in the whole collection, counting other pages. */
	count: number;
	/** The layout the item is rendered in. */
	layout: DataViewLayout;
};

/** Passed to `onlayoutchange` when the layout switches. */
export type DataViewLayoutChange = {
	/** The layout now shown. */
	layout: DataViewLayout;
	/** The layout shown before. */
	previousLayout: DataViewLayout;
};

/** Passed to `onreorder` when an item is moved. */
export type DataViewReorderEvent<Item> = {
	/** The item that moved. */
	item: Item;
	/** The move, with the key of the item and its old and new index on the shown page. */
	intent: ReorderIntent<CollectionKey>;
};

/**
 * The texts and accessible names of a DataView's parts. A partial set is merged over the English
 * defaults.
 */
export type DataViewLabels = {
	/**
	 * The accessible name of the layout toggle.
	 * @default 'Layout'
	 */
	toggle: string;
	/**
	 * The name of the list option of the toggle.
	 * @default 'List'
	 */
	list: string;
	/**
	 * The name of the grid option of the toggle.
	 * @default 'Grid'
	 */
	grid: string;
	/**
	 * The text of the empty item shown when there are no items.
	 * @default 'No results'
	 */
	empty: string;
	/**
	 * The accessible name of an item's reorder handle, given the item's name from `itemLabel`.
	 * @default 'Reorder Item 7' for an item named Item 7
	 */
	reorder: (name: string) => string;
};

/** What a {@link DataView} tells about itself to its `empty` snippet. */
export type DataViewEmptyContext = {
	/** The layout in use. */
	layout: DataViewLayout;
};

/** The ways {@link DataView} gets its items: a collection, or plain items with their key. */
export type DataViewSourceProps<Item> =
	| {
			/** The collection to show. Its page and status are read, and its order written, through the model. */
			collection: Collection<Item, any, any>;
			/** Not available with a collection. */
			items?: never;
			/** Not available with a collection: the collection owns the item keys. */
			key?: never;
	  }
	| {
			/** Not available with plain items. */
			collection?: never;
			/** The items, in order. */
			items: readonly Item[];
			/** Reads the unique key of an item. */
			key: (item: Item, index: number) => CollectionKey;
	  };

/**
 * Snippets and callbacks that customise a {@link DataView}'s presentation, not its structure.
 * The `item` snippet is required.
 */
export type DataViewTemplates<Item> = {
	/** Renders the content of one item, in either layout. */
	item: Snippet<[item: Item, context: DataViewItemContext]>;
	/** Renders the content of the empty item. It replaces `labels.empty`. */
	empty?: Snippet<[context: DataViewEmptyContext]>;
	/**
	 * Renders a skeleton placeholder, emitted as `<template data-ui-skeleton-template>` for a
	 * theme or script to copy while the collection loads.
	 */
	placeholder?: Snippet;
	/** Returns attributes for the item's native element. The view's own attributes win. */
	itemAttributes?: (
		item: Item,
		context: DataViewItemContext
	) => HTMLAttributes<HTMLDivElement> | undefined;
	/**
	 * The name of an item for its reorder handle.
	 * @default String(key)
	 */
	itemLabel?: (item: Item) => string;
};

/** Options of `reorderable`. */
export type DataViewReorderOptions = {
	/**
	 * Adds dragging with a mouse or pen: from the handle only, or from the whole item. Without
	 * it items move by the keyboard through their handle only.
	 * @default 'handle'
	 */
	pointer?: 'handle' | 'item';
};

/**
 * Props of {@link DataView}. It takes either a `collection` or `items` with a `key`, an `item`
 * snippet and a `listProps` name. `class` and every other attribute go to the root `<div>`.
 */
export type DataViewProps<Item> = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
	DataDrivenAuthoring<DataViewSourceProps<Item>, DataViewTemplates<Item>> & {
		/** Attributes of the `role="list"` element, with its required accessible name. */
		listProps: Omit<
			HTMLAttributes<HTMLDivElement>,
			'children' | 'role' | 'aria-label' | 'aria-labelledby'
		> &
			AccessibleName;
		/**
		 * The layout in use. Bindable.
		 * @default 'list'
		 */
		layout?: DataViewLayout;
		/**
		 * Shows the layout toggle, a ToggleGroup that cannot be emptied.
		 * @default false
		 */
		toggle?: boolean;
		/** Called when the layout switches through the toggle or a change of `layout`. */
		onlayoutchange?: (change: DataViewLayoutChange) => void;
		/**
		 * Lets items be moved by drag or keyboard, as `data-reorderable`. It needs a collection that
		 * can reorder, and is off while the query is sorted or loading.
		 * @default false
		 */
		reorderable?: boolean | DataViewReorderOptions;
		/** Called with the move before it shows. A throw or rejection rolls the move back. */
		onreorder?: (event: DataViewReorderEvent<Item>) => void | Promise<unknown>;
		/** Called with the error when `onreorder` throws or rejects and the move was rolled back. */
		onreordererror?: (error: unknown, event: DataViewReorderEvent<Item>) => void;
		/** The texts of the view's parts. A partial set is merged over the English defaults. */
		labels?: Partial<DataViewLabels>;
	};

/** The statuses a DataView shows as `data-status`. */
export type DataViewStatus = CollectionStatus;
