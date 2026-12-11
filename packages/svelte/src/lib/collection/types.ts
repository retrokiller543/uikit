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
	/** The query shown before this one, or `undefined` for the first request. */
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
	/** The query the page answers. Reconciling makes it the collection's query. */
	query: Query;
	/** The revision of the intent the page answers. A page older than the latest intent is dropped. */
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

/** Options of {@link createCollection}. */
export type CollectionOptions<
	Item,
	Criteria extends CriterionDefinitions<Item>,
	Sorts extends SortDefinitions<Item>
> = {
	/** Reads the unique key of an item. */
	key: (item: Item, index: number) => CollectionKey;
	/** Where the items come from. */
	source: CollectionSource<Item, CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>>;
	/** The criteria the collection can filter by, by id. */
	criteria?: Criteria;
	/** The sorts the collection can order by, by id. */
	sort?: Sorts;
	/**
	 * The items per page.
	 * @default Infinity
	 */
	pageSize?: number;
	/**
	 * The query to start from. Missing parts take their defaults, and a missing criterion its
	 * definition's default. An external source starts from its initial page's query instead.
	 */
	initial?: Partial<
		Omit<CollectionModelSnapshot<CriteriaValues<Criteria>, keyof Sorts & string>, 'criteria'>
	> & {
		/** The starting value of some or all criteria. */
		criteria?: Partial<CriteriaValues<Criteria>>;
	};
};

/** A reactive model of a filtered, sorted and paged collection. */
export interface Collection<
	Item,
	Criteria extends CriterionDefinitions<Item>,
	Sorts extends SortDefinitions<Item>
> {
	/** The query. Assign to its `criteria`, `sort`, `page` and `pageSize` to change what is shown. */
	readonly query: CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>;
	/** The shown page. */
	readonly result: CollectionResult<Item>;
	/**
	 * Where loading stands. A local source is always `ready`; a loader is `idle` until its first
	 * load starts, which never happens on the server.
	 */
	readonly status: CollectionStatus;
	/**
	 * The error of the last failed load while `status` is `error`, otherwise `undefined`. An
	 * invalid response is a `CollectionError` `invalid-response`. An invalid external initial page
	 * can also carry `invalid-page`, `invalid-page-size` or `unknown-sort`.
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
	/** Whether {@link Collection.reorder} may run now: no sort applies and nothing is loading. */
	readonly canReorder: boolean;
	/** Loads the current query again. */
	refresh(): void;
	/** Sets the given criteria, or all of them when none are given, back to their defaults. */
	reset(ids?: (keyof Criteria & string)[]): void;
	/** Returns a plain, JSON-safe copy of the query, with `pageSize: 'all'` for one page. */
	snapshot(): CollectionModelSnapshot<CriteriaValues<Criteria>, keyof Sorts & string>;
	/**
	 * Sets the query from a copy of the snapshot. A missing criterion takes its default, and
	 * `pageSize` may be `'all'` or `Infinity` for one page. Throws `CollectionError` `invalid-page`,
	 * `invalid-page-size` or `unknown-sort` and changes nothing when the snapshot's page, page size
	 * or sort is invalid.
	 */
	restore(snapshot: CollectionModelSnapshot<CriteriaValues<Criteria>, keyof Sorts & string>): void;
	/**
	 * Shows a page an external owner produced and makes its query the collection's query, without
	 * asking the owner again. A page whose revision is older than the latest intent is dropped, and
	 * an invalid page sets the `error` status. Throws `CollectionError` `unsupported-source` unless
	 * the source is external.
	 */
	reconcile(
		page: ExternalPage<Item, CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>>
	): void;
	/**
	 * Moves an item within the shown page at once, then waits for `apply` to store the move. The
	 * move is undone and the error rethrown when `apply` throws or rejects. The manual order lasts
	 * until the query changes, a new page arrives or `reconcile` runs. Rejects with `CollectionError`
	 * `reorder-unavailable`, without touching the order, while `canReorder` is false.
	 */
	reorder(
		intent: ReorderIntent<CollectionKey>,
		apply: (intent: ReorderIntent<CollectionKey>) => void | Promise<void>
	): Promise<void>;
	/** Aborts pending loads and stops reacting to changes. */
	destroy(): void;
}
