import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLTdAttributes } from 'svelte/elements';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { Collection, SelectionChange } from '../../collection/types.js';
import type { AccessibleName, SnippetOrLabel } from '../../utils/index.js';

/**
 * A column of a {@link Table}. Columns are data: the table renders one header and one cell per row
 * for each.
 */
export type TableColumn<Item, Id extends string = string> = {
	/** The unique, non-empty id of the column. Two columns with one id throw `duplicate-column`. */
	id: Id;
	/** The header content: a text or a snippet. */
	header: SnippetOrLabel;
	/**
	 * Reads the value this column shows for an item. It is the cell's content unless a `cell` snippet
	 * renders it. With plain `items` a sortable column also sorts by it, so return the number or
	 * `Date` itself and format it in `cell`.
	 */
	value: (item: Item) => unknown;
	/**
	 * The alignment of the header and its cells, as `data-align`.
	 * @default 'start'
	 */
	align?: 'start' | 'center' | 'end';
	/**
	 * Makes the header sortable. `true` sorts by the column's `id`; a string names the sort id of the
	 * collection to use instead, such as a column whose sort has another id. With a `collection`, the
	 * id must be one of the collection's sorts. The table does not check this: with an unknown one, a
	 * local collection throws `unknown-sort` when it renders after the press, and a loader or an
	 * external source receives the id as it is. With plain `items` there is no collection to name, so
	 * any value just makes the column sortable by its `value`.
	 */
	sort?: true | string;
	/**
	 * Renders the column's cells as `<th scope="row">` in place of `<td>`, so each names its row.
	 * @default false
	 */
	rowHeader?: boolean;
};

/** What a {@link Table} tells about a row to its snippets and attribute callbacks. */
export type TableRowContext = {
	/** The key of the row's item. */
	key: CollectionKey;
	/** The zero-based position of the row on the shown page. */
	index: number;
	/**
	 * The one-based position of the row in the whole collection, counting earlier pages. The header
	 * is not counted: the row's `aria-rowindex` is this plus one.
	 */
	rowIndex: number;
	/**
	 * Whether activating the row calls `onrowactivate`. In `rowAttributes` it only says whether
	 * `onrowactivate` is given, because that callback is what can lock the row with
	 * `data-no-row-open`; in `cell`, `cellAttributes` and `onrowactivate` a locked row is `false`.
	 */
	activatable: boolean;
};

/** What a {@link Table} tells about a cell to its `cell` snippet and `cellAttributes`. */
export type TableCellContext = TableRowContext & {
	/** What the column's `value` returned for the row's item. */
	value: unknown;
};

/**
 * The texts and accessible names of a Table's parts. A partial set is merged over the English
 * defaults.
 */
export type TableLabels = {
	/**
	 * The text of the full-width row shown when there are no rows.
	 * @default 'No results'
	 */
	empty: string;
	/**
	 * The accessible name of a row's hidden activation button, given the row's name from `rowLabel`.
	 * @default 'Open row 7' for a row named 7
	 */
	activateRow: (name: string) => string;
	/**
	 * The accessible name of the select-all checkbox, which selects the rows of the shown page.
	 * @default 'Select all rows'
	 */
	selectAll: string;
	/**
	 * The accessible name of a row's checkbox, given the row's name from `rowLabel`.
	 * @default 'Select row 7' for a row named 7
	 */
	selectRow: (name: string) => string;
	/**
	 * The accessible name of the disabled checkbox of a row that cannot be selected, given the row's
	 * name and the reason `selectable` returned. A row that cannot be selected and has no reason is
	 * named by `selectRow`.
	 * @default 'Row 7 cannot be selected: Locked' for a row named 7 and the reason 'Locked'
	 */
	unavailableRow: (name: string, reason: string) => string;
};

/** The ways {@link Table} gets its rows: a collection, or plain items with their key. */
export type TableSourceProps<Item> =
	| {
			/** The collection to show. Its sort, page and status are read and written through the model. */
			collection: Collection<Item, any, any>;
			/** Not available with a collection. */
			items?: never;
			/** Not available with a collection: the collection owns the item keys. */
			key?: never;
			/** Not available with a collection: create it with a `selection` option instead. */
			selected?: never;
			/** Not available with a collection: create it with a `selection` option instead. */
			selectable?: never;
			/** Not available with a collection: create it with a `selection` option instead. */
			onselectionchange?: never;
	  }
	| {
			/** Not available with plain items. */
			collection?: never;
			/** The rows. The table sorts them in memory by the columns that have `sort`. */
			items: readonly Item[];
			/** Reads the unique key of an item. */
			key: (item: Item, index: number) => CollectionKey;
			/**
			 * The selected keys, with `selection`. Bindable: the table writes a new set when the user
			 * changes the selection, and shows the keys it holds. Keys of rows that are not in `items`
			 * stay.
			 * @default an empty set
			 */
			selected?: ReadonlySet<CollectionKey>;
			/**
			 * Tells whether a row can be selected: `true`, or `false` or the reason it cannot, which
			 * names its disabled checkbox. Without it every row can. A row that stops being selectable
			 * stays selected until it is deselected.
			 */
			selectable?: (item: Item) => boolean | string;
			/**
			 * Called with the new keys and what changed, after the user changes the selection and
			 * `selected` was written, but not when nothing would change.
			 */
			onselectionchange?: (next: ReadonlySet<CollectionKey>, change: SelectionChange) => void;
	  };

/**
 * Optional snippets and callbacks that customise a {@link Table}'s presentation, not its
 * structure.
 */
export type TableTemplates<Item, Id extends string> = {
	/** Renders a cell in place of its column's `value`. */
	cell?: Snippet<[item: Item, column: TableColumn<Item, Id>, context: TableCellContext]>;
	/**
	 * Renders the content of the full-width empty row. It replaces `labels.empty`. `columnCount` is
	 * the number of columns the row spans, with the checkbox column when there is one.
	 */
	empty?: Snippet<[context: { columnCount: number }]>;
	/**
	 * Returns attributes for the native `<tr>` of a row. `data-no-row-open` (other than `false`
	 * or `'false'`) makes the row not activatable.
	 */
	rowAttributes?: (
		item: Item,
		context: TableRowContext
	) => HTMLAttributes<HTMLTableRowElement> | undefined;
	/**
	 * Returns attributes for the native cell, a `<td>` or the `<th>` of a `rowHeader` column. The
	 * table's own attributes win, and `colspan` is ignored.
	 */
	cellAttributes?: (
		item: Item,
		column: TableColumn<Item, Id>,
		context: TableRowContext
	) => HTMLTdAttributes | undefined;
	/**
	 * Called when a row is activated by a click on non-interactive content or by its activation
	 * button. Giving it makes rows `data-activatable`.
	 */
	onrowactivate?: (item: Item, context: TableRowContext, event: MouseEvent) => void;
	/**
	 * The name of a row for its activation button and its checkbox.
	 * @default String(key)
	 */
	rowLabel?: (item: Item) => string;
};

/** A Table's name: a visible `caption`, or exactly one of `aria-label` and `aria-labelledby`. */
export type TableName =
	| ({
			/** The visible caption, a text or a snippet. It names the table. */
			caption: SnippetOrLabel;
	  } & { 'aria-label'?: never; 'aria-labelledby'?: never })
	| ({
			/** Not allowed together with an `aria-label` or `aria-labelledby`. */
			caption?: never;
	  } & AccessibleName);

/**
 * Props of {@link Table}. It takes either a `collection` or `items` with a `key`, a `columns` list
 * and a name. `class` and every other attribute go to the `<table>`.
 */
export type TableProps<Item, Id extends string = string> = Omit<
	HTMLAttributes<HTMLTableElement>,
	'children' | 'aria-label' | 'aria-labelledby' | 'onselectionchange'
> &
	DataDrivenAuthoring<TableSourceProps<Item>, TableTemplates<Item, Id>> &
	TableName & {
		/** The columns, in order. Ids must be non-empty and unique. */
		columns: readonly TableColumn<Item, Id>[];
		/**
		 * The spacing density, as `data-density`.
		 * @default 'comfortable'
		 */
		density?: 'compact' | 'comfortable';
		/**
		 * Adds a leading column of checkboxes: one per row and a select-all in the header, which
		 * selects the rows of the shown page and shows none, some or all of them. With a `collection`
		 * it must have been created with the `selection` option, otherwise the table throws
		 * `CollectionError` `selection-unavailable`. With plain `items` use `selected`, `selectable`
		 * and `onselectionchange`.
		 * @default false
		 */
		selection?: boolean;
		/** The texts of the table's parts. A partial set is merged over the English defaults. */
		labels?: Partial<TableLabels>;
	};
