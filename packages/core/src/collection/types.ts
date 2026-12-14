/** The identity of one item in a collection. Keys are unique within a source. */
export type CollectionKey = string | number;

/** Which way a sort key orders its values. */
export type SortDirection = 'ascending' | 'descending';

/** One key of a sort: a sort definition id and its direction. */
export type SortKey<Id extends string = string> = {
	/** The id of the sort definition. */
	id: Id;
	/** The direction to order by. */
	direction: SortDirection;
};

/** A plain value a criterion can hold at its leaves. */
export type CriterionScalar = string | number | boolean | null;

/** A JSON-safe value of a criterion. */
export type CriterionValue =
	| CriterionScalar
	| readonly CriterionValue[]
	| { readonly [key: string]: CriterionValue | undefined };

/** An item with its key and its position in the source. */
export type CollectionEntry<Item> = {
	/** The source item. */
	item: Item;
	/** The item's key. */
	key: CollectionKey;
	/** The position in the source, server offset included. It breaks sort ties. */
	index: number;
};

/** What a collection shows: its criteria values, sort keys and page. */
export type CollectionQuery<
	Values extends Record<string, CriterionValue> = Record<string, CriterionValue>,
	SortId extends string = string
> = {
	/** The value of every criterion by id. */
	criteria: Values;
	/** The sort keys, applied in order. */
	sort: SortKey<SortId>[];
	/** The one-based page. */
	page: number;
	/** The items per page, or `Infinity` for one page. */
	pageSize: number;
};

/** A plain, serialisable copy of a query. */
export type CollectionSnapshot<
	Values extends Record<string, CriterionValue> = Record<string, CriterionValue>,
	SortId extends string = string
> = CollectionQuery<Values, SortId>;

/** One page of items as a remote source returns it. */
export type CollectionPage<Item> = {
	/** The items of the page. */
	items: readonly Item[];
	/** The number of items matching the query across all pages. */
	total: number;
};

/** The page a collection shows, with its position in the whole result. */
export type CollectionResult<Item> = {
	/** The entries of the shown page. */
	entries: CollectionEntry<Item>[];
	/** The number of items matching the query across all pages. */
	total: number;
	/** The shown page, clamped into range. */
	page: number;
	/** The items per page. */
	pageSize: number;
	/** The number of pages, at least 1. */
	pages: number;
	/** The one-based position of the first shown entry, 0 when empty. */
	from: number;
	/** The one-based position of the last shown entry, 0 when empty. */
	to: number;
};
