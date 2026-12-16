import type {
	ActiveCriterion,
	CollectionKey,
	CollectionPage,
	CollectionQuery,
	CollectionResult,
	CollectionSnapshot,
	CriteriaValues,
	CriterionDefinitions,
	CriterionValue,
	SelectionState,
	SortDefinitions
} from '@tosic/uikit-core/collection';
import type { ReorderIntent } from '../attachments/sortable/types.js';

/** Where a collection is in loading its result. */
export type CollectionStatus = 'idle' | 'loading' | 'ready' | 'refreshing' | 'error';

/** What made a collection ask its source for a result. */
export type CollectionCause = 'initialize' | 'criteria' | 'sort' | 'page' | 'page-size' | 'refresh';

/** Loads one page for a query. Abort the signal's work when the query is superseded. */
export type CollectionLoader<Item, Query> = (
	query: Query,
	signal: AbortSignal,
	cause: CollectionCause
) => Promise<CollectionPage<Item>>;

/** A request to produce a result for a query, handed to an external source. */
export type CollectionIntent<Query> = {
	/** The query to produce a result for. */
	query: Query;
	/** The query of the page shown when the collection asked, or `undefined` while none was shown. */
	previous: Query | undefined;
	/** What made the collection ask. */
	cause: CollectionCause;
	/** The number of the request. Later requests have larger numbers. */
	revision: number;
};

/** A source that filters, sorts and pages an in-memory array. */
export type LocalSource<Item> = {
	/** Marks the source as local. */
	kind: 'local';
	/** Reads the items. It may read reactive state. */
	items: () => readonly Item[];
};

/** A page an external owner produced, with the query it answers. */
export type ExternalPage<Item, Query> = CollectionPage<Item> & {
	/**
	 * The query the page answers. Reconciling makes it the collection's query. A page number past
	 * the last page makes the collection ask for the last one.
	 */
	query: Query;
	/**
	 * The revision of the intent the page answers. A page older than the latest intent is dropped,
	 * and so is one that answers it after the query has changed again. Without a revision the page
	 * is always taken.
	 */
	revision?: number;
};

/** A source whose result an owner supplies, for example from a router or a query cache. */
export type ExternalSource<Item, Query> = {
	/** Marks the source as external. */
	kind: 'external';
	/** The result to show before any request, with the query it answers. */
	initial: ExternalPage<Item, Query>;
	/** Called when the query changes. Resolve it, then pass the answer to `reconcile`. */
	onquery: (intent: CollectionIntent<Query>) => void | Promise<void>;
};

/** Where a collection gets its items: a local array, a loader function or an external owner. */
export type CollectionSource<Item, Query> =
	LocalSource<Item> | CollectionLoader<Item, Query> | ExternalSource<Item, Query>;

/**
 * A plain, JSON-safe copy of a collection's query. A page size of `Infinity` ("show all") is
 * written as `'all'`, because `JSON.stringify` turns `Infinity` into `null`.
 */
export type CollectionModelSnapshot<
	Values extends Record<string, CriterionValue> = Record<string, CriterionValue>,
	SortId extends string = string
> = Omit<CollectionSnapshot<Values, SortId>, 'pageSize'> & {
	/** The items per page, or `'all'` for one page. */
	pageSize: number | 'all';
};

/** `CollectionQuery` with the criterion values and sort ids of the given definitions. */
export type TypedQuery<Criteria, Sorts> = CollectionQuery<
	CriteriaValues<Criteria>,
	keyof Sorts & string
>;

/** `CollectionModelSnapshot` with the criterion values and sort ids of the given definitions. */
export type TypedSnapshot<Criteria, Sorts> = CollectionModelSnapshot<
	CriteriaValues<Criteria>,
	keyof Sorts & string
>;

/** Why the selection changed: one row, a range of rows, the shown page, or a clear. */
export type SelectionReason = 'row' | 'range' | 'page' | 'clear';

/** What a selection change was about. */
export type SelectionChange = {
	/** What the user did. */
	reason: SelectionReason;
	/** The row that was toggled, for `row` and `range`. */
	key?: CollectionKey;
};

/** Options of a collection's selection. */
export type SelectionOptions<Item> = {
	/**
	 * Tells whether an item can be selected: `true`, or `false` or a reason it cannot. Without it
	 * every item can. An item that stops being selectable stays selected until it is deselected.
	 */
	selectable?: (item: Item) => boolean | string;
	/**
	 * Reads the selected keys, which makes the selection controlled: the collection then only
	 * proposes changes through `onchange` and shows what this returns. Without it the collection
	 * keeps the selection itself.
	 */
	value?: () => ReadonlySet<CollectionKey>;
	/**
	 * Called with the proposed keys when the user changes the selection, but not when nothing would
	 * change. The set is new; the app may keep it.
	 */
	onchange?: (next: ReadonlySet<CollectionKey>, change: SelectionChange) => void;
};

/**
 * The selection of a collection. Keys of items that are no longer shown stay selected, because a
 * server page may simply not include them; only `clear` or the app drops them. Selecting needs an
 * item on the shown page that is selectable. A page or range change leaves items that are not
 * selectable alone in both directions, so a locked row stays as it is; only deselecting the row
 * itself with `toggle`, and `clear`, drop it.
 */
export interface CollectionSelection<Item> {
	/** The selected keys. */
	readonly keys: ReadonlySet<CollectionKey>;
	/** The key a range starts from: the row of the shown page toggled last, until `clear`. */
	readonly anchor: CollectionKey | undefined;
	/** Whether the shown page's selectable items are none, some or all selected. */
	readonly pageState: SelectionState;
	/** Whether the key is selected. */
	has(key: CollectionKey): boolean;
	/** `true` when the item can be selected, otherwise `false` or the reason it cannot. */
	eligibility(item: Item): boolean | string;
	/**
	 * Selects or deselects a key. With `range` the shown page's keys from the anchor to the key
	 * change together, skipping those that are not selectable. A key that is not selectable, or not
	 * on the shown page, cannot be selected: nothing changes. An error thrown by the `onchange`
	 * option is passed on.
	 */
	toggle(key: CollectionKey, on: boolean, options?: { range?: boolean }): void;
	/** Selects or deselects the shown page's selectable items; other keys are left alone. */
	togglePage(on: boolean): void;
	/** Deselects every key, those of other pages too, and forgets the anchor. */
	clear(): void;
}

/** Options of {@link createCollection}. */
export type CollectionOptions<
	Item,
	Criteria extends CriterionDefinitions<Item>,
	Sorts extends SortDefinitions<Item>
> = {
	/** Reads the unique key of an item. */
	key: (item: Item, index: number) => CollectionKey;
	/** Where the items come from. */
	source: CollectionSource<Item, TypedQuery<Criteria, Sorts>>;
	/** The criteria the collection can filter by, by id. */
	criteria?: Criteria;
	/** The sorts the collection can order by, by id. */
	sort?: Sorts;
	/**
	 * The items per page.
	 * @default Infinity
	 */
	pageSize?: number;
	/** Turns on selection of the shown page's items; see {@link Collection.selection}. */
	selection?: SelectionOptions<Item>;
	/**
	 * The query to start from. Missing parts take their defaults, and a missing or `undefined`
	 * criterion its definition's default. A criterion that is not defined is dropped. An external
	 * source starts from its initial page's query instead.
	 */
	initial?: Partial<Omit<TypedSnapshot<Criteria, Sorts>, 'criteria'>> & {
		/** The starting value of some or all criteria. */
		criteria?: Partial<CriteriaValues<Criteria>>;
	};
};

/**
 * A reactive model of a filtered, sorted and paged collection. An `$effect` can assign to `query`
 * and call every method that changes the collection: it then depends on what it passes in, not on
 * what the collection reads to carry that out. `reconcile` follows the properties of its page and
 * the rows in `items`, not the fields inside a row or inside its `query`. The exception is
 * `query.criteria.q = x`, which reads the `criteria` object: assigning a new `query.criteria` runs
 * such an effect again.
 */
export interface Collection<
	Item,
	Criteria extends CriterionDefinitions<Item>,
	Sorts extends SortDefinitions<Item>
> {
	/**
	 * The query. Assign to its `criteria`, `sort`, `page` and `pageSize` to change what is shown.
	 * Assigned criteria are copied, so later changes to the assigned object are not followed.
	 * Assigning a `page` that is not a positive integer throws `CollectionError` `invalid-page`, and
	 * a `pageSize` that is neither that nor `Infinity` throws `invalid-page-size`.
	 */
	readonly query: TypedQuery<Criteria, Sorts>;
	/**
	 * The shown page, in the manual order while one applies (see {@link Collection.reorder}). With a
	 * loader or an external source the previous page stays shown until the next arrives, and
	 * {@link Collection.settled} says whether the shown page answers the current query.
	 */
	readonly result: CollectionResult<Item>;
	/**
	 * Where loading stands. A local source is always `ready`; a loader is `idle` until its first
	 * load starts, which never happens on the server.
	 */
	readonly status: CollectionStatus;
	/**
	 * The error of the last failed load while `status` is `error`, otherwise `undefined`. It is what
	 * the loader or `onquery` threw, or a `CollectionError` for an invalid page: `invalid-response`
	 * for bad items or a bad total, `invalid-key` or `duplicate-key` for a bad item key. The query of
	 * an external page can also give `invalid-page`, `invalid-page-size` or `unknown-sort`.
	 */
	readonly error: unknown;
	/** Whether the shown result answers the current query. A local source is always settled. */
	readonly settled: boolean;
	/** What caused the latest load, or `undefined` before the first and for a local source. */
	readonly cause: CollectionCause | undefined;
	/** The criteria that currently narrow the collection. */
	readonly active: ActiveCriterion[];
	/** The criterion and sort definitions the collection was created with. */
	readonly definitions: { criteria: Criteria; sort: Sorts };
	/**
	 * Whether {@link Collection.reorder} may run now: no sort applies, the shown page answers the
	 * current query, nothing is loading and no earlier move is waiting for its `apply`.
	 */
	readonly canReorder: boolean;
	/** Loads the current query again. Does nothing for a local source, which has nothing to load. */
	refresh(): void;
	/** Sets the given criteria, or all of them when none are given, back to their defaults. */
	reset(ids?: (keyof Criteria & string)[]): void;
	/** Returns a plain, JSON-safe copy of the query, with `pageSize: 'all'` for one page. */
	snapshot(): TypedSnapshot<Criteria, Sorts>;
	/**
	 * Sets the query from a copy of the snapshot. A missing or `undefined` criterion takes its
	 * default, one that is not defined is dropped, and `pageSize` may be `'all'` or `Infinity` for
	 * one page. Throws `CollectionError` `invalid-page`, `invalid-page-size` or `unknown-sort` and
	 * changes nothing when the snapshot's page, page size or sort is invalid.
	 */
	restore(snapshot: TypedSnapshot<Criteria, Sorts>): void;
	/**
	 * Shows a page an external owner produced and makes its query the collection's query, without
	 * asking the owner again. The exception is a query past the last page: the collection then turns
	 * to the last page and asks for it, unless it was destroyed. A page is dropped
	 * when its revision is older than the latest intent, or answers it after the query has changed
	 * again; one without a revision is always taken. An invalid page sets the `error` status. Throws
	 * `CollectionError` `unsupported-source` unless the source is external.
	 */
	reconcile(page: ExternalPage<Item, TypedQuery<Criteria, Sorts>>): void;
	/**
	 * Moves an item within the shown page at once, then waits for `apply` to store the move. The
	 * move is undone and the error rethrown when `apply` throws or rejects. The manual order lasts
	 * until the query changes, a new page arrives or is reconciled or, for a local source, the keys
	 * of the items or their order change. Such a change shows once `apply` is done, so the app can
	 * store the move in its items during `apply`, later or never. Rejects with `CollectionError`,
	 * without calling `apply`: `reorder-unavailable` while `canReorder` is false, and `invalid-key`
	 * when `activeId` is not the key of an item on the shown page.
	 */
	reorder(
		intent: ReorderIntent<CollectionKey>,
		apply: (intent: ReorderIntent<CollectionKey>) => void | Promise<void>
	): Promise<void>;
	/** The selection, or `undefined` when the collection was created without the `selection` option. */
	readonly selection: CollectionSelection<Item> | undefined;
	/** Aborts pending loads and stops reacting to changes. */
	destroy(): void;
}
