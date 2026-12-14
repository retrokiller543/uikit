# Reference: @tosic/uikit-svelte/filter-bar

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/filter-bar`.

## API

### FilterBar

A named `<search>` element that edits a collection's criteria and sort through its `query`: a
search field for each search criterion, an inline checkbox for each boolean one (checked is
`true`, unchecked is `null`), a chip that opens a panel for each select, range and custom
criterion, a select for the sort, and a Reset button shown while any criterion is active,
including one the bar does not show; Reset leaves the sort as it is. A polite status announces the number of results when it
changes. Pressing Reset moves focus to the search field, or to the bar itself without one.

`criteria` chooses which criteria show and in which order; the others still apply. A custom
criterion without `options` is drawn by the `criterion` snippet, and `actions` adds content after
the sort and Reset. `labels` replaces any of the English texts, `debounce` delays writing typed
text and numbers, and `class` and every other attribute go to the `<search>`. No control of the
bar belongs to a surrounding form.

The component ships only structural CSS. A theme styles `[data-ui-filter-bar]`, its `search`,
`toggle`, `criterion` (with `data-kind` and `data-active`), `trigger`, `panel`, `option`, `clear`,
`sort`, `reset` and `summary` parts.

**Example**

```svelte
<FilterBar {collection} aria-label="Filter accounts" criteria={['q', 'city', 'active']} />
```

**Props:** `FilterBarProps`

### FilterBarCriterionContext<Id extends string = string>

What a FilterBar tells the `criterion` snippet about a custom criterion that has no options.

| Member       | Type                                       | Default | Description                                                         |
| ------------ | ------------------------------------------ | ------- | ------------------------------------------------------------------- |
| `id`         | `Id`                                       |         | The id of the criterion in the collection's definitions.            |
| `definition` | `CriterionDefinition<any, CriterionValue>` |         | The criterion's definition, with its label, kind and default value. |
| `value`      | `CriterionValue`                           |         | The criterion's current value.                                      |
| `set`        | `(value: CriterionValue) => void`          |         | Sets the criterion's value on the collection's query.               |
| `reset`      | `() => void`                               |         | Sets the criterion back to its default value.                       |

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

### FilterBarLabels

The texts and accessible names of a FilterBar's parts. A partial set is merged over the English
defaults.

| Member        | Type                                                                                       | Default                                                  | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `any`         | `string`                                                                                   | `'Any'`                                                  | The text of the option that clears a single-select criterion, and what a chip shows for a criterion with no value.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `min`         | `string`                                                                                   | `'Min'`                                                  | The accessible name of a range criterion's lower bound input.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `max`         | `string`                                                                                   | `'Max'`                                                  | The accessible name of a range criterion's upper bound input.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `clear`       | `(label: string) => string`                                                                | `'Clear City' for a criterion labelled City`             | The accessible name of a chip's clear button, given the criterion's label.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `reset`       | `string`                                                                                   | `'Reset'`                                                | The text of the reset button, which sets every criterion back to its default.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `sort`        | `string`                                                                                   | `'Sort by'`                                              | The accessible name of the sort select.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `sortDefault` | `string`                                                                                   | `'Default'`                                              | The text of the sort select's placeholder option, which clears the sort.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `sortOption`  | `(label: string, direction: SortDirection) => string`                                      | `'Name (ascending)' for a sort labelled Name`            | The text of a sort option, given the sort's label and its direction.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `results`     | `(total: number) => string`                                                                | `'12 results' for 12 items, and '1 result' for one`      | The polite announcement of the result, given the number of items in the whole collection.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `range`       | `(min: number \| undefined, max: number \| undefined) => string`                           | `'5 to 9', 'from 5' or 'up to 9'`                        | The text of a range criterion's value in a chip's name, given its bounds; a side the user left empty is `undefined`.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `value`       | `(label: string, value: string, context: { id: string; value: CriterionValue }) => string` | `'City: Stockholm, Malmo' for a criterion labelled City` | The accessible name of a chip's trigger and of its panel, given the criterion's label, a text for its value, and the criterion's id and raw value. The text is the chosen options' labels joined by commas, `range(min, max)` for a range, `any` when nothing is chosen, and for a custom criterion without options a string, number or boolean as text. Any other value of a custom criterion has an empty text, so the default shows only the criterion's label; an app can name such a value itself from `context.value`. |

### SortDirection

Which way a sort key orders its values.

```ts
type SortDirection = 'ascending' | 'descending';
```

### FilterBarProps<Id extends string = string>

Props of `FilterBar`. It is a named `<search>` element that renders a collection's criteria
and sort. `class` and every other attribute go to the `<search>`.

| Member       | Type                                                              | Default                                                         | Description                                                                                                                                                                                |
| ------------ | ----------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `collection` | `Collection<any, Record<Id, CriterionDefinition<any, any>>, any>` |                                                                 | The collection whose criteria and sort the bar edits, through its `query`.                                                                                                                 |
| `criteria?`  | `readonly NoInfer<Id>[]`                                          | `every criterion, in the order of the collection's definitions` | The ids of the criteria to show, in order. Criteria not listed are left out of the bar but still apply. An id the collection does not define throws `CollectionError` `unknown-criterion`. |
| `sort?`      | `boolean`                                                         | `true`                                                          | Shows the sort select when the collection defines at least one sort.                                                                                                                       |
| `summary?`   | `boolean`                                                         | `true`                                                          | Shows the polite result count.                                                                                                                                                             |
| `debounce?`  | `number`                                                          | `0`                                                             | The milliseconds to wait after the last keystroke before a search criterion's text is written to the query. Zero writes at once.                                                           |
| `criterion?` | `Snippet<[FilterBarCriterionContext<NoInfer<Id>>]>`               |                                                                 | Renders a custom criterion that has no `options`. Custom criteria with `options` render as a select.                                                                                       |
| `actions?`   | `Snippet`                                                         |                                                                 | Extra content placed after the sort and the reset button, such as a layout toggle.                                                                                                         |
| `labels?`    | `Partial<FilterBarLabels>`                                        |                                                                 | The texts and accessible names of the bar's parts. A partial set is merged over the English defaults.                                                                                      |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `aria-label`, `aria-labelledby`.

Takes exactly one alternative of `AccessibleName`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

### Collection<Item, Criteria extends CriterionDefinitions<Item>, Sorts extends SortDefinitions<Item>>

A reactive model of a filtered, sorted and paged collection. An `$effect` can assign to `query`
and call every method that changes the collection: it then depends on what it passes in, not on
what the collection reads to carry that out. `reconcile` follows the properties of its page and
the rows in `items`, not the fields inside a row or inside its `query`. The exception is
`query.criteria.q = x`, which reads the `criteria` object: assigning a new `query.criteria` runs
such an effect again.

| Member        | Type                                                                                                                              | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `query`       | `CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>`                                                                 |         | The query. Assign to its `criteria`, `sort`, `page` and `pageSize` to change what is shown. Assigned criteria are copied, so later changes to the assigned object are not followed. Assigning a `page` that is not a positive integer throws `CollectionError` `invalid-page`, and a `pageSize` that is neither that nor `Infinity` throws `invalid-page-size`.                                                                                                                                                                                                                                                                           |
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
| `snapshot`    | `() => CollectionModelSnapshot<CriteriaValues<Criteria>, keyof Sorts & string>`                                                   |         | Returns a plain, JSON-safe copy of the query, with `pageSize: 'all'` for one page.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `restore`     | `(snapshot: CollectionModelSnapshot<CriteriaValues<Criteria>, keyof Sorts & string>) => void`                                     |         | Sets the query from a copy of the snapshot. A missing or `undefined` criterion takes its default, one that is not defined is dropped, and `pageSize` may be `'all'` or `Infinity` for one page. Throws `CollectionError` `invalid-page`, `invalid-page-size` or `unknown-sort` and changes nothing when the snapshot's page, page size or sort is invalid.                                                                                                                                                                                                                                                                                |
| `reconcile`   | `(page: ExternalPage<Item, CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>>) => void`                             |         | Shows a page an external owner produced and makes its query the collection's query, without asking the owner again. The exception is a query past the last page: the collection then turns to the last page and asks for it, unless it was destroyed. A page is dropped when its revision is older than the latest intent, or answers it after the query has changed again; one without a revision is always taken. An invalid page sets the `error` status. Throws `CollectionError` `unsupported-source` unless the source is external.                                                                                                 |
| `reorder`     | `(intent: ReorderIntent<CollectionKey>, apply: (intent: ReorderIntent<CollectionKey>) => void \| Promise<void>) => Promise<void>` |         | Moves an item within the shown page at once, then waits for `apply` to store the move. The move is undone and the error rethrown when `apply` throws or rejects. The manual order lasts until the query changes, a new page arrives or is reconciled or, for a local source, the keys of the items or their order change. Such a change shows once `apply` is done, so the app can store the move in its items during `apply`, later or never. Rejects with `CollectionError`, without calling `apply`: `reorder-unavailable` while `canReorder` is false, and `invalid-key` when `activeId` is not the key of an item on the shown page. |
| `selection`   | `CollectionSelection<Item> \| undefined`                                                                                          |         | The selection, or `undefined` when the collection was created without the `selection` option.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `destroy`     | `() => void`                                                                                                                      |         | Aborts pending loads and stops reacting to changes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### CriterionDefinitions<Item>

Criterion definitions by id.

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

### CollectionQuery<Values extends Record<string, CriterionValue> = Record<string, CriterionValue>, SortId extends string = string>

What a collection shows: its criteria values, sort keys and page.

| Member     | Type                | Default | Description                                     |
| ---------- | ------------------- | ------- | ----------------------------------------------- |
| `criteria` | `Values`            |         | The value of every criterion by id.             |
| `sort`     | `SortKey<SortId>[]` |         | The sort keys, applied in order.                |
| `page`     | `number`            |         | The one-based page.                             |
| `pageSize` | `number`            |         | The items per page, or `Infinity` for one page. |

### SortKey<Id extends string = string>

One key of a sort: a sort definition id and its direction.

| Member      | Type            | Default | Description                    |
| ----------- | --------------- | ------- | ------------------------------ |
| `id`        | `Id`            |         | The id of the sort definition. |
| `direction` | `SortDirection` |         | The direction to order by.     |

### CriteriaValues<Definitions>

The value type of every criterion in a set of definitions.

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

### CollectionKey

The identity of one item in a collection. Keys are unique within a source.

```ts
type CollectionKey = string | number;
```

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

### CollectionModelSnapshot<Values extends Record<string, CriterionValue> = Record<string, CriterionValue>, SortId extends string = string>

A plain, JSON-safe copy of a collection's query. A page size of `Infinity` ("show all") is
written as `'all'`, because `JSON.stringify` turns `Infinity` into `null`.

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

### ExternalPage<Item, Query>

A page an external owner produced, with the query it answers.

| Member      | Type              | Default | Description                                                                                                                                                                                                |
| ----------- | ----------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`     | `readonly Item[]` |         | The items of the page.                                                                                                                                                                                     |
| `total`     | `number`          |         | The number of items matching the query across all pages.                                                                                                                                                   |
| `query`     | `Query`           |         | The query the page answers. Reconciling makes it the collection's query. A page number past the last page makes the collection ask for the last one.                                                       |
| `revision?` | `number`          |         | The revision of the intent the page answers. A page older than the latest intent is dropped, and so is one that answers it after the query has changed again. Without a revision the page is always taken. |

### CollectionPage<Item>

One page of items as a remote source returns it.

| Member  | Type              | Default | Description                                              |
| ------- | ----------------- | ------- | -------------------------------------------------------- |
| `items` | `readonly Item[]` |         | The items of the page.                                   |
| `total` | `number`          |         | The number of items matching the query across all pages. |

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

| Member        | Type                                                                        | Default | Description                                                                                                                                                                                                                                                   |
| ------------- | --------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keys`        | `ReadonlySet<CollectionKey>`                                                |         | The selected keys.                                                                                                                                                                                                                                            |
| `anchor`      | `CollectionKey \| undefined`                                                |         | The key a range starts from: the row of the shown page toggled last, until `clear`.                                                                                                                                                                           |
| `pageState`   | `SelectionState`                                                            |         | Whether the shown page's selectable items are none, some or all selected.                                                                                                                                                                                     |
| `has`         | `(key: CollectionKey) => boolean`                                           |         | Whether the key is selected.                                                                                                                                                                                                                                  |
| `eligibility` | `(item: Item) => boolean \| string`                                         |         | `true` when the item can be selected, otherwise `false` or the reason it cannot.                                                                                                                                                                              |
| `toggle`      | `(key: CollectionKey, on: boolean, options?: { range?: boolean; }) => void` |         | Selects or deselects a key. With `range` the shown page's keys from the anchor to the key change together, skipping those that are not selectable. A key that is not selectable, or not on the shown page, cannot be selected: nothing changes. Never throws. |
| `togglePage`  | `(on: boolean) => void`                                                     |         | Selects or deselects the shown page's selectable items; other keys are left alone.                                                                                                                                                                            |
| `clear`       | `() => void`                                                                |         | Deselects every key, those of other pages too, and forgets the anchor.                                                                                                                                                                                        |

### SelectionState

How many of a set of keys are selected: none of them, some of them, or all of them.

```ts
type SelectionState = 'none' | 'some' | 'all';
```

### CollectionCause

What made a collection ask its source for a result.

```ts
type CollectionCause = 'initialize' | 'criteria' | 'sort' | 'page' | 'page-size' | 'refresh';
```
