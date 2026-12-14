import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { ReorderIntent } from '../../attachments/sortable/types.js';
import type { Collection } from '../../collection/types.js';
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
	 * Renders a skeleton placeholder, emitted as `<template data-ui-skeleton-template>` inside the
	 * list. It shows nothing by itself: it appears, copied once per expected item, only while
	 * `skeleton()` is attached to the list through `listProps`. It must render exactly one root
	 * element, or the skeleton ignores it.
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
	 * Where a mouse or pen drag starts: on the handle only, or anywhere on the item. The keyboard
	 * always moves items through their handle, whatever this is.
	 * @default 'handle'
	 */
	pointer?: 'handle' | 'item';
};

/**
 * Props of {@link DataView}. It takes either a `collection` or `items` with a `key`, an `item`
 * snippet and a `listProps` name. `class` and every other attribute go to the root `<div>`.
 */
export type DataViewProps<Item> = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'placeholder'> &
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
		/** Called when a person switches the layout with the toggle, not when the app sets `layout`. */
		onlayoutchange?: (change: DataViewLayoutChange) => void;
		/**
		 * Lets items be moved by drag or keyboard, as `data-reorderable`. It works with plain `items`
		 * too, because the view makes its own collection from them. It is off while the query is
		 * sorted, while anything loads or while an earlier move is being stored.
		 * @default false
		 */
		reorderable?: boolean | DataViewReorderOptions;
		/**
		 * Called to store a move, which already shows. A throw or rejection undoes the move.
		 */
		onreorder?: (event: DataViewReorderEvent<Item>) => void | Promise<unknown>;
		/**
		 * Called with the error when `onreorder` throws or rejects and the move was rolled back. An
		 * error it does not receive goes to `reportError`, so the window gets an `error` event: a
		 * failed `onreorder` without this callback, an error this callback throws itself, and a move
		 * that the collection refuses.
		 */
		onreordererror?: (error: unknown, event: DataViewReorderEvent<Item>) => void;
		/** The texts of the view's parts. A partial set is merged over the English defaults. */
		labels?: Partial<DataViewLabels>;
	};
