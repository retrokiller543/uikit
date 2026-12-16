# Reference: @tosic/uikit-svelte/collection

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/collection`.

## API

### createCollection

Creates a reactive model of a filtered, sorted and paged collection. Its `query` is plain state,
so controls can `bind:` to it. With a local source `result` shows the page for the current query;
with a loader or an external source it keeps the previous page until the next arrives, and
`settled` says whether the shown page answers the current query.

A local source (`localSource`) filters, sorts and pages in memory with no effects, so it works
anywhere, including module scope and the server. A loader or an external source starts effects,
so create such a collection in a component script or inside `$effect.root`; on the server a
loader stays `idle` and an external source shows its initial page, or stays `loading` when that
page's query is past the last page.

Throws `CollectionError` `invalid-page`, `invalid-page-size` or `unknown-sort` when `pageSize` or
`initial` holds an invalid page, page size or sort. An invalid initial page of an external source
sets the `error` status instead.

```ts
function createCollection<
	Item,
	Criteria extends CriterionDefinitions<Item> = {},
	Sorts extends SortDefinitions<Item> = {}
>(options: CollectionOptions<Item, Criteria, Sorts>): Collection<Item, Criteria, Sorts>;
```

**Example**

```ts
const accounts = createCollection({
	key: (account) => account.id,
	source: localSource(() => data.accounts),
	criteria: { q: searchCriterion({ label: 'Search', value: (account) => account.name }) },
	sort: { balance: sortBy({ label: 'Balance', value: (account) => account.balance }) },
	pageSize: 20
});
```

### externalSource

Marks options as an external source: an owner answers each query and calls `reconcile`.

```ts
function externalSource<Item, Query>(
	options: Omit<ExternalSource<Item, Query>, 'kind'>
): ExternalSource<Item, Query>;
```

### localSource

Marks a getter of items as a local source: the collection filters, sorts and pages it.

```ts
function localSource<Item>(items: () => readonly Item[]): LocalSource<Item>;
```

### booleanCriterion

A yes or no filter. `null` means any.

```ts
function booleanCriterion<Item>(options: {
	label: string;
	value: Accessor<Item, boolean | null | undefined>;
}): CriterionDefinition<Item, boolean | null, 'boolean'>;
```

### createEntries

Builds entries from items, validating keys. Throws `CollectionError` for an invalid or duplicate key.

```ts
function createEntries<Item>(
	items: readonly Item[],
	key: (item: Item, index: number) => CollectionKey,
	offset?: number
): CollectionEntry<Item>[];
```

### customCriterion

A criterion with caller-defined matching.

```ts
function customCriterion<Item, Value extends CriterionValue>(options: {
	label: string;
	defaultValue: Value;
	match: (item: Item, value: Value) => boolean;
	active?: ((value: Value) => boolean) | undefined;
	options?: readonly CriterionOption<CriterionScalar>[] | undefined;
	encode?: ((value: Value) => string[]) | undefined;
	decode?: ((values: readonly string[]) => Value | undefined) | undefined;
}): CriterionDefinition<Item, Value, 'custom'>;
```

### fromSearchParams

Reads URL search parameters into a partial snapshot, ignoring malformed values.

```ts
function fromSearchParams(
	params: URLSearchParams,
	options: SearchParamsOptions
): Partial<CollectionSnapshot>;
```

### rangeCriterion

An inclusive numeric range over one accessor.

```ts
function rangeCriterion<Item>(options: {
	label: string;
	value: Accessor<Item, number | null | undefined>;
}): CriterionDefinition<Item, RangeValue, 'range'>;
```

### searchCriterion

A case-insensitive substring search over one or more accessors.

```ts
function searchCriterion<Item>(options: {
	label: string;
	value: TextAccessor<Item> | readonly TextAccessor<Item>[];
	normalize?: ((text: string) => string) | undefined;
}): CriterionDefinition<Item, string, 'search'>;
```

### selectCriterion

A choice of one option. Its item accessor may return an array that matches by intersection. Throws `CollectionError` `ambiguous-option` when two option values share a text or an option value is `null`, because `null` means no selection.
A choice of several options, matched when any selected value matches.

```ts
function selectCriterion<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value> & { multiple?: false | undefined }
): CriterionDefinition<Item, Value | null, 'select'>;
function selectCriterion<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value> & { multiple: true }
): CriterionDefinition<Item, Value[], 'select'>;
```

### sortBy

Defines a sort by accessor or by comparator.

```ts
function sortBy<Item>(
	options:
		| { label: string; value: Accessor<Item, unknown> }
		| { label: string; compare: (a: Item, b: Item) => number }
): SortDefinition<Item>;
```

### toSearchParams

Writes a query as URL search parameters, leaving out defaults.

```ts
function toSearchParams(query: CollectionQuery, options: SearchParamsOptions): URLSearchParams;
```

### CollectionOptions<Item, Criteria extends CriterionDefinitions<Item>, Sorts extends SortDefinitions<Item>>

Options of `createCollection`.

| Option       | Type                                                                                                                                                               | Default    | Description                                                                                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`        | `(item: Item, index: number) => CollectionKey`                                                                                                                     |            | Reads the unique key of an item.                                                                                                                                                                                                          |
| `source`     | `CollectionSource<Item, TypedQuery<Criteria, Sorts>>`                                                                                                              |            | Where the items come from.                                                                                                                                                                                                                |
| `criteria?`  | `Criteria`                                                                                                                                                         |            | The criteria the collection can filter by, by id.                                                                                                                                                                                         |
| `sort?`      | `Sorts`                                                                                                                                                            |            | The sorts the collection can order by, by id.                                                                                                                                                                                             |
| `pageSize?`  | `number`                                                                                                                                                           | `Infinity` | The items per page.                                                                                                                                                                                                                       |
| `selection?` | `SelectionOptions<Item>`                                                                                                                                           |            | Turns on selection of the shown page's items; see `Collection.selection`.                                                                                                                                                                 |
| `initial?`   | `Partial<Omit<TypedSnapshot<Criteria, Sorts>, 'criteria'>> & { /** The starting value of some or all criteria. */ criteria?: Partial<CriteriaValues<Criteria>>; }` |            | The query to start from. Missing parts take their defaults, and a missing or `undefined` criterion its definition's default. A criterion that is not defined is dropped. An external source starts from its initial page's query instead. |

### CriterionDefinitions<Item>

Criterion definitions by id.

### CriterionDefinition<Item, Value extends CriterionValue, Kind extends CriterionKind = CriterionKind>

A criterion: its default, when it is active, how it matches an item and how it maps to a URL.

| Member         | Type                                                | Default | Description                                                                      |
| -------------- | --------------------------------------------------- | ------- | -------------------------------------------------------------------------------- |
| `kind`         | `Kind`                                              |         | The kind of criterion.                                                           |
| `label`        | `string`                                            |         | The text to show for it.                                                         |
| `defaultValue` | `Value`                                             |         | The value when nothing is set.                                                   |
| `multiple?`    | `boolean`                                           |         | Whether a select holds several values.                                           |
| `options?`     | `readonly CriterionOption[]`                        |         | The choices of a select.                                                         |
| `active`       | `(value: Value) => boolean`                         |         | Whether the value narrows the collection.                                        |
| `match`        | `(item: Item, value: Value) => boolean`             |         | Whether the item passes the value.                                               |
| `encode?`      | `(value: Value) => string[]`                        |         | Maps the value to URL parameter values.                                          |
| `decode?`      | `(values: readonly string[]) => Value \| undefined` |         | Maps URL parameter values back to a value, or `undefined` when they are invalid. |

### CriterionValue

A JSON-safe value of a criterion.

```ts
type CriterionValue =
	| CriterionScalar
	| readonly CriterionValue[]
	| {
			readonly [key: string]: CriterionValue | undefined;
	  };
```

### CriterionScalar

A plain value a criterion can hold at its leaves.

```ts
type CriterionScalar = string | number | boolean | null;
```

### CriterionKind

The kind of a criterion.

```ts
type CriterionKind = 'search' | 'select' | 'boolean' | 'range' | 'custom';
```

### CriterionOption<Value extends CriterionScalar = CriterionScalar>

One choice of a select criterion.

| Member  | Type     | Default | Description                      |
| ------- | -------- | ------- | -------------------------------- |
| `value` | `Value`  |         | The value the option stands for. |
| `label` | `string` |         | The text to show for it.         |

### SortDefinitions<Item>

Sort definitions by id.

### SortDefinition<Item>

How to order items: by the value an accessor reads, or by a comparator, never both.

Exactly one of these alternatives applies.

**Alternative 1**

| Member     | Type                      | Default | Description                  |
| ---------- | ------------------------- | ------- | ---------------------------- |
| `label`    | `string`                  |         | The text to show for it.     |
| `value`    | `Accessor<Item, unknown>` |         | Reads the value to order by. |
| `compare?` | `never`                   |         | Not allowed with `value`.    |

**Alternative 2**

| Member    | Type                           | Default | Description                 |
| --------- | ------------------------------ | ------- | --------------------------- |
| `label`   | `string`                       |         | The text to show for it.    |
| `compare` | `(a: Item, b: Item) => number` |         | Orders two items.           |
| `value?`  | `never`                        |         | Not allowed with `compare`. |

### Accessor<Item, Value>

Reads one value out of an item.

```ts
type Accessor<Item, Value> = (item: Item) => Value;
```

### CollectionKey

The identity of one item in a collection. Keys are unique within a source.

```ts
type CollectionKey = string | number;
```

### CollectionSource<Item, Query>

Where a collection gets its items: a local array, a loader function or an external owner.

```ts
type CollectionSource<Item, Query> =
	LocalSource<Item> | CollectionLoader<Item, Query> | ExternalSource<Item, Query>;
```

### LocalSource<Item>

A source that filters, sorts and pages an in-memory array.

| Member  | Type                    | Default | Description                                  |
| ------- | ----------------------- | ------- | -------------------------------------------- |
| `kind`  | `'local'`               |         | Marks the source as local.                   |
| `items` | `() => readonly Item[]` |         | Reads the items. It may read reactive state. |

### CollectionLoader<Item, Query>

Loads one page for a query. Abort the signal's work when the query is superseded.

```ts
type CollectionLoader<Item, Query> = (
	query: Query,
	signal: AbortSignal,
	cause: CollectionCause
) => Promise<CollectionPage<Item>>;
```

### CollectionCause

What made a collection ask its source for a result.

```ts
type CollectionCause = 'initialize' | 'criteria' | 'sort' | 'page' | 'page-size' | 'refresh';
```

### CollectionPage<Item>

One page of items as a remote source returns it.

| Member  | Type              | Default | Description                                              |
| ------- | ----------------- | ------- | -------------------------------------------------------- |
| `items` | `readonly Item[]` |         | The items of the page.                                   |
| `total` | `number`          |         | The number of items matching the query across all pages. |

### ExternalSource<Item, Query>

A source whose result an owner supplies, for example from a router or a query cache.

| Member    | Type                                                         | Default | Description                                                                     |
| --------- | ------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------- |
| `kind`    | `'external'`                                                 |         | Marks the source as external.                                                   |
| `initial` | `ExternalPage<Item, Query>`                                  |         | The result to show before any request, with the query it answers.               |
| `onquery` | `(intent: CollectionIntent<Query>) => void \| Promise<void>` |         | Called when the query changes. Resolve it, then pass the answer to `reconcile`. |

### ExternalPage<Item, Query>

A page an external owner produced, with the query it answers.

| Member      | Type              | Default | Description                                                                                                                                                                                                |
| ----------- | ----------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`     | `readonly Item[]` |         | The items of the page.                                                                                                                                                                                     |
| `total`     | `number`          |         | The number of items matching the query across all pages.                                                                                                                                                   |
| `query`     | `Query`           |         | The query the page answers. Reconciling makes it the collection's query. A page number past the last page makes the collection ask for the last one.                                                       |
| `revision?` | `number`          |         | The revision of the intent the page answers. A page older than the latest intent is dropped, and so is one that answers it after the query has changed again. Without a revision the page is always taken. |

### CollectionIntent<Query>

A request to produce a result for a query, handed to an external source.

| Member     | Type                 | Default | Description                                                                                 |
| ---------- | -------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `query`    | `Query`              |         | The query to produce a result for.                                                          |
| `previous` | `Query \| undefined` |         | The query of the page shown when the collection asked, or `undefined` while none was shown. |
| `cause`    | `CollectionCause`    |         | What made the collection ask.                                                               |
| `revision` | `number`             |         | The number of the request. Later requests have larger numbers.                              |

### TypedQuery<Criteria, Sorts>

`CollectionQuery` with the criterion values and sort ids of the given definitions.

| Member     | Type                | Default | Description                                     |
| ---------- | ------------------- | ------- | ----------------------------------------------- |
| `criteria` | `Values`            |         | The value of every criterion by id.             |
| `sort`     | `SortKey<SortId>[]` |         | The sort keys, applied in order.                |
| `page`     | `number`            |         | The one-based page.                             |
| `pageSize` | `number`            |         | The items per page, or `Infinity` for one page. |

### CriteriaValues<Definitions>

The value type of every criterion in a set of definitions.

### SortKey<Id extends string = string>

One key of a sort: a sort definition id and its direction.

| Member      | Type            | Default | Description                    |
| ----------- | --------------- | ------- | ------------------------------ |
| `id`        | `Id`            |         | The id of the sort definition. |
| `direction` | `SortDirection` |         | The direction to order by.     |

### SortDirection

Which way a sort key orders its values.

```ts
type SortDirection = 'ascending' | 'descending';
```

### CollectionQuery<Values extends Record<string, CriterionValue> = Record<string, CriterionValue>, SortId extends string = string>

What a collection shows: its criteria values, sort keys and page.

| Member     | Type                | Default | Description                                     |
| ---------- | ------------------- | ------- | ----------------------------------------------- |
| `criteria` | `Values`            |         | The value of every criterion by id.             |
| `sort`     | `SortKey<SortId>[]` |         | The sort keys, applied in order.                |
| `page`     | `number`            |         | The one-based page.                             |
| `pageSize` | `number`            |         | The items per page, or `Infinity` for one page. |

### SelectionOptions<Item>

Options of a collection's selection.

| Option        | Type                                                                  | Default | Description                                                                                                                                                                                                    |
| ------------- | --------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `selectable?` | `(item: Item) => boolean \| string`                                   |         | Tells whether an item can be selected: `true`, or `false` or a reason it cannot. Without it every item can. An item that stops being selectable stays selected until it is deselected.                         |
| `value?`      | `() => ReadonlySet<CollectionKey>`                                    |         | Reads the selected keys, which makes the selection controlled: the collection then only proposes changes through `onchange` and shows what this returns. Without it the collection keeps the selection itself. |
| `onchange?`   | `(next: ReadonlySet<CollectionKey>, change: SelectionChange) => void` |         | Called with the proposed keys when the user changes the selection, but not when nothing would change. The set is new; the app may keep it.                                                                     |

### SelectionChange

What a selection change was about.

| Member   | Type              | Default | Description                                      |
| -------- | ----------------- | ------- | ------------------------------------------------ |
| `reason` | `SelectionReason` |         | What the user did.                               |
| `key?`   | `CollectionKey`   |         | The row that was toggled, for `row` and `range`. |

### SelectionReason

Why the selection changed: one row, a range of rows, the shown page, or a clear.

```ts
type SelectionReason = 'row' | 'range' | 'page' | 'clear';
```

### TypedSnapshot<Criteria, Sorts>

`CollectionModelSnapshot` with the criterion values and sort ids of the given definitions.

| Member     | Type                | Default | Description                                  |
| ---------- | ------------------- | ------- | -------------------------------------------- |
| `criteria` | `Values`            |         | The value of every criterion by id.          |
| `sort`     | `SortKey<SortId>[]` |         | The sort keys, applied in order.             |
| `page`     | `number`            |         | The one-based page.                          |
| `pageSize` | `number \| 'all'`   |         | The items per page, or `'all'` for one page. |

### CollectionSnapshot<Values extends Record<string, CriterionValue> = Record<string, CriterionValue>, SortId extends string = string>

A plain, serialisable copy of a query.

| Member     | Type                | Default | Description                                     |
| ---------- | ------------------- | ------- | ----------------------------------------------- |
| `criteria` | `Values`            |         | The value of every criterion by id.             |
| `sort`     | `SortKey<SortId>[]` |         | The sort keys, applied in order.                |
| `page`     | `number`            |         | The one-based page.                             |
| `pageSize` | `number`            |         | The items per page, or `Infinity` for one page. |

### CollectionModelSnapshot<Values extends Record<string, CriterionValue> = Record<string, CriterionValue>, SortId extends string = string>

A plain, JSON-safe copy of a collection's query. A page size of `Infinity` ("show all") is
written as `'all'`, because `JSON.stringify` turns `Infinity` into `null`.

| Member     | Type                | Default | Description                                  |
| ---------- | ------------------- | ------- | -------------------------------------------- |
| `criteria` | `Values`            |         | The value of every criterion by id.          |
| `sort`     | `SortKey<SortId>[]` |         | The sort keys, applied in order.             |
| `page`     | `number`            |         | The one-based page.                          |
| `pageSize` | `number \| 'all'`   |         | The items per page, or `'all'` for one page. |

### Collection<Item, Criteria extends CriterionDefinitions<Item>, Sorts extends SortDefinitions<Item>>

A reactive model of a filtered, sorted and paged collection. An `$effect` can assign to `query`
and call every method that changes the collection: it then depends on what it passes in, not on
what the collection reads to carry that out. `reconcile` follows the properties of its page and
the rows in `items`, not the fields inside a row or inside its `query`. The exception is
`query.criteria.q = x`, which reads the `criteria` object: assigning a new `query.criteria` runs
such an effect again.

| Member        | Type                                                                                                                              | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `query`       | `TypedQuery<Criteria, Sorts>`                                                                                                     |         | The query. Assign to its `criteria`, `sort`, `page` and `pageSize` to change what is shown. Assigned criteria are copied, so later changes to the assigned object are not followed. Assigning a `page` that is not a positive integer throws `CollectionError` `invalid-page`, and a `pageSize` that is neither that nor `Infinity` throws `invalid-page-size`.                                                                                                                                                                                                                                                                           |
| `result`      | `CollectionResult<Item>`                                                                                                          |         | The shown page, in the manual order while one applies (see `Collection.reorder`). With a loader or an external source the previous page stays shown until the next arrives, and `Collection.settled` says whether the shown page answers the current query.                                                                                                                                                                                                                                                                                                                                                                               |
| `status`      | `CollectionStatus`                                                                                                                |         | Where loading stands. A local source is always `ready`; a loader is `idle` until its first load starts, which never happens on the server.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `error`       | `unknown`                                                                                                                         |         | The error of the last failed load while `status` is `error`, otherwise `undefined`. It is what the loader or `onquery` threw, or a `CollectionError` for an invalid page: `invalid-response` for bad items or a bad total, `invalid-key` or `duplicate-key` for a bad item key. The query of an external page can also give `invalid-page`, `invalid-page-size` or `unknown-sort`.                                                                                                                                                                                                                                                        |
| `settled`     | `boolean`                                                                                                                         |         | Whether the shown result answers the current query. A local source is always settled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `cause`       | `CollectionCause \| undefined`                                                                                                    |         | What caused the latest load, or `undefined` before the first and for a local source.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `active`      | `ActiveCriterion[]`                                                                                                               |         | The criteria that currently narrow the collection.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `definitions` | `{ criteria: Criteria; sort: Sorts }`                                                                                             |         | The criterion and sort definitions the collection was created with.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `canReorder`  | `boolean`                                                                                                                         |         | Whether `Collection.reorder` may run now: no sort applies, the shown page answers the current query, nothing is loading and no earlier move is waiting for its `apply`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `refresh`     | `() => void`                                                                                                                      |         | Loads the current query again. Does nothing for a local source, which has nothing to load.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `reset`       | `(ids?: (keyof Criteria & string)[]) => void`                                                                                     |         | Sets the given criteria, or all of them when none are given, back to their defaults.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `snapshot`    | `() => TypedSnapshot<Criteria, Sorts>`                                                                                            |         | Returns a plain, JSON-safe copy of the query, with `pageSize: 'all'` for one page.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `restore`     | `(snapshot: TypedSnapshot<Criteria, Sorts>) => void`                                                                              |         | Sets the query from a copy of the snapshot. A missing or `undefined` criterion takes its default, one that is not defined is dropped, and `pageSize` may be `'all'` or `Infinity` for one page. Throws `CollectionError` `invalid-page`, `invalid-page-size` or `unknown-sort` and changes nothing when the snapshot's page, page size or sort is invalid.                                                                                                                                                                                                                                                                                |
| `reconcile`   | `(page: ExternalPage<Item, TypedQuery<Criteria, Sorts>>) => void`                                                                 |         | Shows a page an external owner produced and makes its query the collection's query, without asking the owner again. The exception is a query past the last page: the collection then turns to the last page and asks for it, unless it was destroyed. A page is dropped when its revision is older than the latest intent, or answers it after the query has changed again; one without a revision is always taken. An invalid page sets the `error` status. Throws `CollectionError` `unsupported-source` unless the source is external.                                                                                                 |
| `reorder`     | `(intent: ReorderIntent<CollectionKey>, apply: (intent: ReorderIntent<CollectionKey>) => void \| Promise<void>) => Promise<void>` |         | Moves an item within the shown page at once, then waits for `apply` to store the move. The move is undone and the error rethrown when `apply` throws or rejects. The manual order lasts until the query changes, a new page arrives or is reconciled or, for a local source, the keys of the items or their order change. Such a change shows once `apply` is done, so the app can store the move in its items during `apply`, later or never. Rejects with `CollectionError`, without calling `apply`: `reorder-unavailable` while `canReorder` is false, and `invalid-key` when `activeId` is not the key of an item on the shown page. |
| `selection`   | `CollectionSelection<Item> \| undefined`                                                                                          |         | The selection, or `undefined` when the collection was created without the `selection` option.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `destroy`     | `() => void`                                                                                                                      |         | Aborts pending loads and stops reacting to changes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### CollectionResult<Item>

The page a collection shows, with its position in the whole result.

| Member     | Type                      | Default | Description                                                    |
| ---------- | ------------------------- | ------- | -------------------------------------------------------------- |
| `entries`  | `CollectionEntry<Item>[]` |         | The entries of the shown page.                                 |
| `total`    | `number`                  |         | The number of items matching the query across all pages.       |
| `page`     | `number`                  |         | The shown page, clamped into range.                            |
| `pageSize` | `number`                  |         | The items per page.                                            |
| `pages`    | `number`                  |         | The number of pages, at least 1.                               |
| `from`     | `number`                  |         | The one-based position of the first shown entry, 0 when empty. |
| `to`       | `number`                  |         | The one-based position of the last shown entry, 0 when empty.  |

### CollectionEntry<Item>

An item with its key and its position in the source.

| Member  | Type            | Default | Description                                                              |
| ------- | --------------- | ------- | ------------------------------------------------------------------------ |
| `item`  | `Item`          |         | The source item.                                                         |
| `key`   | `CollectionKey` |         | The item's key.                                                          |
| `index` | `number`        |         | The position in the source, server offset included. It breaks sort ties. |

### CollectionStatus

Where a collection is in loading its result.

```ts
type CollectionStatus = 'idle' | 'loading' | 'ready' | 'refreshing' | 'error';
```

### ActiveCriterion

An active criterion as plain values.

| Member  | Type             | Default | Description              |
| ------- | ---------------- | ------- | ------------------------ |
| `id`    | `string`         |         | The criterion id.        |
| `kind`  | `CriterionKind`  |         | The kind of criterion.   |
| `label` | `string`         |         | The text to show for it. |
| `value` | `CriterionValue` |         | The current value.       |

### ReorderIntent<Id extends SortableId>

A requested move of one item, expressed against stable ids. Indexes refer to the list as it
is now (`fromIndex`) and as it will be after the move (`toIndex`).

| Member      | Type     | Default | Description                                                                       |
| ----------- | -------- | ------- | --------------------------------------------------------------------------------- |
| `activeId`  | `Id`     |         | The item being moved.                                                             |
| `fromIndex` | `number` |         | Current index of the item in the ordered list.                                    |
| `toIndex`   | `number` |         | Index the item will have after the move, clamped into the list bounds.            |
| `beforeId?` | `Id`     |         | The item that will directly follow the moved one; undefined when it lands last.   |
| `afterId?`  | `Id`     |         | The item that will directly precede the moved one; undefined when it lands first. |

### SortableId

Stable identity of a sortable item. Must be unique within one sortable and not change when items reorder.

```ts
type SortableId = string | number;
```

### CollectionSelection<Item>

The selection of a collection. Keys of items that are no longer shown stay selected, because a
server page may simply not include them; only `clear` or the app drops them. Selecting needs an
item on the shown page that is selectable. A page or range change leaves items that are not
selectable alone in both directions, so a locked row stays as it is; only deselecting the row
itself with `toggle`, and `clear`, drop it.

| Member        | Type                                                                        | Default | Description                                                                                                                                                                                                                                                                                            |
| ------------- | --------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `keys`        | `ReadonlySet<CollectionKey>`                                                |         | The selected keys.                                                                                                                                                                                                                                                                                     |
| `anchor`      | `CollectionKey \| undefined`                                                |         | The key a range starts from: the row of the shown page toggled last, until `clear`.                                                                                                                                                                                                                    |
| `pageState`   | `SelectionState`                                                            |         | Whether the shown page's selectable items are none, some or all selected.                                                                                                                                                                                                                              |
| `has`         | `(key: CollectionKey) => boolean`                                           |         | Whether the key is selected.                                                                                                                                                                                                                                                                           |
| `eligibility` | `(item: Item) => boolean \| string`                                         |         | `true` when the item can be selected, otherwise `false` or the reason it cannot.                                                                                                                                                                                                                       |
| `toggle`      | `(key: CollectionKey, on: boolean, options?: { range?: boolean; }) => void` |         | Selects or deselects a key. With `range` the shown page's keys from the anchor to the key change together, skipping those that are not selectable. A key that is not selectable, or not on the shown page, cannot be selected: nothing changes. An error thrown by the `onchange` option is passed on. |
| `togglePage`  | `(on: boolean) => void`                                                     |         | Selects or deselects the shown page's selectable items; other keys are left alone.                                                                                                                                                                                                                     |
| `clear`       | `() => void`                                                                |         | Deselects every key, those of other pages too, and forgets the anchor.                                                                                                                                                                                                                                 |

### SelectionState

How many of a set of keys are selected: none of them, some of them, or all of them.

```ts
type SelectionState = 'none' | 'some' | 'all';
```

### SearchParamsOptions

What the URL codec needs to know about a collection.

| Option      | Type                        | Default | Description                                                                  |
| ----------- | --------------------------- | ------- | ---------------------------------------------------------------------------- |
| `criteria`  | `CriterionDefinitions<any>` |         | The criterion definitions by id.                                             |
| `sorts`     | `SortDefinitions<any>`      |         | The sort definitions by id, used to drop unknown sort ids when reading.      |
| `pageSize?` | `number`                    |         | The default page size, which is left out of the URL.                         |
| `prefix?`   | `string`                    |         | A prefix for every parameter name, so several collections can share one URL. |

### RangeValue

An inclusive numeric range. A missing side is open.

| Member | Type     | Default | Description                  |
| ------ | -------- | ------- | ---------------------------- |
| `min?` | `number` |         | The smallest accepted value. |
| `max?` | `number` |         | The largest accepted value.  |

### TextAccessor<Item>

Reads the text, or texts, a search looks through.

```ts
type TextAccessor<Item> = Accessor<Item, string | readonly string[] | null | undefined>;
```

### SelectOptions<Item, Value extends CriterionScalar>

The options every select criterion takes.

| Option    | Type                                                             | Default | Description                                                                                       |
| --------- | ---------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `label`   | `string`                                                         |         | The text to show for the criterion.                                                               |
| `value`   | `Accessor<Item, Value \| readonly Value[] \| null \| undefined>` |         | Reads the value, or values, an item has for the criterion.                                        |
| `options` | `readonly CriterionOption<Value>[]`                              |         | The choices. A value must be unique by its text and must not be `null`, which means no selection. |
| `match?`  | `(itemValue: Value, selected: Value) => boolean`                 |         | Whether an item's value matches a selected one; equality when omitted.                            |

### CollectionErrorCode

Why a collection operation was rejected.

```ts
type CollectionErrorCode =
	| 'invalid-key'
	| 'duplicate-key'
	| 'invalid-page'
	| 'invalid-page-size'
	| 'unknown-sort'
	| 'unknown-criterion'
	| 'missing-criterion-snippet'
	| 'reserved-criterion'
	| 'ambiguous-option'
	| 'invalid-response'
	| 'unsupported-source'
	| 'reorder-unavailable'
	| 'selection-unavailable'
	| 'invalid-column'
	| 'duplicate-column'
	| 'invalid-threshold'
	| 'virtualizer-bound';
```

### CollectionError

The error every collection function throws. It carries a stable code.

```ts
new CollectionError(code: CollectionErrorCode, message: string): CollectionError;
```

| Member | Type                  | Default | Description               |
| ------ | --------------------- | ------- | ------------------------- |
| `code` | `CollectionErrorCode` |         | The reason for the error. |
