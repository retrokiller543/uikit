# Collection: Table, DataView, FilterBar, Pagination and virtualisation

**Branch:** port/pagination
**Issue:** #64

## Goal

Port row 14 of `docs/plans/2026-12-09-headless-port/plan.md` from uikit-old
(`retrokiller543/uikit-old` @ d049a69; local clone `/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`),
following the design agreed in #64. The port covers `src/lib/components/Collection/` (controller,
controls, List, Grid, DataList, DataGrid, DataCollection, virtualization, CollectionViewToggle),
`Table/`, `DataTable/`, `FilterBar/`, `FilterChip/` and `src/lib/virtual.ts`.

The result is one collection model and four headless components that read it:

- **The collection model** is `createCollection({ source, criteria, sort, pageSize })`. Its query is
  plain `$state`, so controls use `bind:`. It has three sources (local, client and external) behind
  one loader shape.
- **Table** is a native `<table>` whose columns are data. Its sort headers drive the model, and
  selection lives in the model.
- **DataView** is one list or grid view (`data-layout="list|grid"`) with an optional layout toggle.
  It replaces List, Grid, DataList, DataGrid and DataCollection.
- **Pagination** is its own component.
- **FilterBar** renders the model's criteria and their popovers. FilterChip's criterion popover moves
  here. Tag stays the plain or removable chip.
- **`/virtual`** is one TanStack-backed binding that DataView accepts, behind the optional peer
  `@tanstack/svelte-virtual`.

The user wants uikit-old's power with simpler internals:

- keep every feature;
- build on the kit's Checkbox, CheckboxGroup, Select, Input, Popover, ToggleGroup, the sortable
  attachment, `DataDrivenAuthoring`, `SelectableItemState` and `AccessibleName`;
- drop what made the old code hard to follow.

The drops are:

- three parallel view families;
- sort UI written three times and filter UI written twice;
- six key aliases and three key validators;
- `subscribe` listener arrays, and controls writing `element.value` from attachments;
- DataTable selection synced three ways;
- the recursive `DeepPath` types;
- `local | client | external` branches in every controller method, plus re-entrancy, revision and
  generation flags;
- the explicit-versus-automatic virtualizer union.

There are nine PRs, in one stack (GitHub stack #91). The user's ceiling is about 1000 code lines per PR, so five PRs
would put two of them well past 1150. Code lines here count:

- source files;
- contract JSON;
- structural CSS;
- both theme files;
- stories.

Tests, test hosts, generated docs, markdown and the lockfile are excluded.

1. `port/collection-core` (#88, open): this plan, and the pure collection functions in core
   (`./collection`).
2. `port/docs-classes` (#89, open): class support in the API docs generator (step T2.7).
3. `port/collection` (#90, open): the runes model in svelte (`./collection`).
4. `port/pagination`: Pagination.
5. `port/table`: Table.
6. `port/data-view`: DataView, with manual reorder.
7. `port/collection-selection`: selection in the model, Table and DataView.
8. `port/filter-bar`: FilterBar.
9. `port/virtual`: the `/virtual` subpath and DataView's virtual rendering.

## Acceptance criteria

### Per component

- Table, DataView, Pagination and FilterBar each have:
  - a contract (`contract/components/<kebab>.json`) checked by `expectContract`;
  - their own subpath;
  - a size budget, set by hand at measured × 1.05 and rounded up to tens;
  - an inline stories file;
  - styling in both `themes/minimal/` and `themes/upwell/`;
  - entries in the upwell hover test for their interactive parts;
  - complete generated docs.
- `./collection` (core and svelte) and `./virtual` have:
  - size budgets for every export;
  - generated reference pages.
- No component ships look. Structural CSS lives in `@layer uikit-structure`, one file per component,
  and only where behaviour or a layout prop needs it:
  - DataView's list column and grid tracks;
  - the rows of FilterBar and Pagination;
  - Table's visually hidden row-activation button and unavailable-reason text;
  - the virtual scroll container and its spacers.
- Layout props work with no theme:
  - `data-layout="list"` stacks the items;
  - `data-layout="grid"` is a CSS grid;
  - FilterBar and Pagination lay out in a wrapping row.

### Sources

- **Local:** `localSource(() => items)` filters, sorts and pages in memory inside a `$derived`. The
  server therefore renders the first page, and a change to the items is picked up.
- **Client:** the loader is `(query, signal, cause) => Promise<page>`.
  - A newer query aborts the older request's signal, and an aborted or superseded result never
    changes state.
  - Cause is `'initialize' | 'criteria' | 'sort' | 'page' | 'page-size' | 'refresh'`.
  - The loader receives a plain snapshot of the query.
  - An out-of-range page reloads the last valid page instead of relabelling the empty result.
  - An invalid response (not an array, a non-integer or negative total, or more items than the page
    size) becomes the `error` status.
- **External:** `externalSource({ initial, onquery })` hands the app the query, revision and cause.
  - The app calls `reconcile(page)`.
  - A page with an older revision is dropped.
  - Reconciling applies the page's query without emitting a new intent, and checks the page against
    its own page size.
  - `reconcile` throws on other sources.

### Criteria

- The kinds are search, select, boolean, range and custom. Each reads its value through accessor
  functions (`value: (item) => item.owner?.name`).
- Missing nested data never throws.
- Active criteria combine with AND.
- `collection.active` lists the active criteria as plain values.
- `reset(ids?)` restores the defaults.

### Sort, paging, status and snapshot

- Sort is stable, with ties kept in source order.
  - It is by accessor or comparator.
  - `null` and `undefined` go last.
  - Numbers compare numerically and everything else with `localeCompare`.
  - An unknown sort id throws.
- `query.sort` is an array of `{ id, direction }`. Core applies every key in order, while every
  header and control in this row sets at most one key (#64, answer 1).
- Paging:
  - Changing the criteria or the sort puts the page back to 1 in the same read, with no
    intermediate render of the old page.
  - Changing the page size does the same.
  - An out-of-range page is clamped in `result.page`.
  - A page or page size that is not a positive integer throws. `pageSize: Infinity` means one page.
- Status is `idle | loading | ready | refreshing | error`.
  - The model also exposes `error`, `settled` and `cause`.
  - `refresh()` reloads, showing `refreshing` once a result has settled.
  - `snapshot()` returns a plain, serialisable copy of the query, and `restore(snapshot)` and
    `initial` take it back.

### URL (#64, answer 2)

- Two pure core functions, `toSearchParams(query, options)` and `fromSearchParams(params, options)`,
  convert between the query and `URLSearchParams`.
- Defaults are omitted and malformed values are ignored.
- There is no router helper.

### Selection (#64, answers 3 and 4)

- Selection lives in the model. It is uncontrolled by default, or controlled through a `value`
  getter and `onchange`. In controlled mode a rejected or deferred proposal leaves every checkbox
  showing the app's set.
- Select-all is tri-state over the eligible keys of the current page, and keeps keys from other
  pages.
- `selectable(item)` returning `false` or a reason string disables that row's checkbox, and the
  reason is part of its accessible name.
- Table and DataView both render selection. DataView's is off by default, with one checkbox per item.
- Shift+click and Shift+Space select the range from the anchor, which the model keeps, to the
  target. This works in both Table and DataView.

### Table

- Columns are data: id, header, value accessor, align, sort, and row header.
- Column ids must be non-empty and unique.
- Row keys must be non-empty strings or finite numbers, and unique. Stable error messages are tested.
- Table needs a name: a `caption`, or `aria-label` / `aria-labelledby`.
- Headers:
  - Sortable headers hold a button.
  - Only the header of the active sort key carries `aria-sort`.
  - A press toggles between ascending and descending.
- Other features:
  - `rowAttributes` and `cellAttributes` reach the native `<tr>` and `<td>`;
  - the `cell` snippet receives a typed context;
  - there is a full-width empty row whose `colspan` includes the selection column.
- Row activation:
  - A click on non-interactive content activates the row.
  - Clicks on `a`, `button`, `input`, `select`, `textarea`, contenteditable or `[data-no-row-open]`
    do not, and neither does a click whose default was prevented.
  - A visually hidden native button in the first cell is the keyboard path.
- Table also works with plain `items` and no model (level 1), sorting in memory.

### DataView

- List and grid share one `item` snippet, which receives the layout.
- `layout` is bindable.
- The `toggle` is a ToggleGroup that cannot be emptied, and `onlayoutchange` reports switches.
- Items keep their identity across reorders: their DOM is reused.
- `aria-posinset` and `aria-setsize` count across pages.
- There is an empty state inside the list semantics, and a `placeholder` snippet emitted as
  `<template data-ui-skeleton-template>`.
- Manual reorder goes through the sortable attachment:
  - pointer drag, and keyboard through a handle;
  - wrapped layout in grid;
  - the move shows at once and is rolled back when `onreorder` throws or rejects;
  - it is disabled while the query is sorted or loading.

### Virtualisation

- Virtualisation is one `createVirtualizer` binding from `@tosic/uikit-svelte/virtual`, and only
  that subpath imports the optional peer.
- Threshold:
  - The default threshold is 200, and a threshold must be a non-negative integer.
  - The view virtualises only above the threshold of loaded items, never the remote total.
  - Below it the view renders normally again.
- SSR:
  - Without `initialRect`, the server renders every item and virtualisation starts after mount.
  - With `initialRect`, the server renders the first range.
- The focused item stays mounted while the range moves, keyed by its stable key, even when items
  are prepended.
- Grid rows are grouped from the browser's resolved columns and regroup on resize without
  remounting items, so focus and input state survive.
- One live binding per virtualizer, released on destroy.
- A reorderable view declines virtualisation and renders every loaded item.

### Pagination and FilterBar

- **Pagination:**
  - It is a `nav` with previous, next and numbered pages, using `aria-current="page"` and gaps.
  - It has an optional status and an optional page-size Select.
  - It works from the model or from a standalone bindable `page` and `pages`.
  - Optional `href(page)` renders links and leaves navigation to the app.
- **FilterBar:**
  - It is a named `<search>` element, not a toolbar.
  - Search has an optional debounce. Booleans are inline checkboxes.
  - Select (single or multiple), range and custom criteria are chips that open a popover.
  - A chip's trigger is named with the criterion and its value, and has a separate clear button
    that moves focus to the trigger before clearing.
  - Choosing a single option and pressing Escape both return focus to the trigger.
  - Option-backed custom criteria keep their scalar value types.
  - Sort is one Select. Reset all is offered while anything is active.
  - The result count is announced politely.

### Gates

- Every behaviour uikit-old's tests covered here has a test, apart from the manual compound parts
  (pending the open question) and mixing explicit with automatic virtualisers (decision 8).
- `just check test` and the Storybook build pass on every branch.

## Approach

Each component follows the merged components on master (Tabs end to end, and row 13):

- `data-ui-*` parts, with state in `data-*` attributes;
- `class` and rest attributes go to the root;
- `$props.id()` for ids;
- `AccessibleName` for required names;
- `DataDrivenAuthoring` from `authoring.ts`;
- change events as interfaces;
- bindables with an untracked default copy (#40);
- every user-facing string in a `labels` prop with English defaults;
- live regions through `announcementAttributes()` from `utils/feedback.ts`;
- stories inline under `Components/<Name>`;
- docs through `@component` and declarations with `@default`.

uikit-old's `<style>` blocks, its `--ui-*` look variables and its hard-coded English are dropped.

### Where the code lives

This mirrors row 13's `./date` and `./files` split.

- **Core `./collection`** (`packages/core/src/collection/`) holds everything pure: types, the entry
  builder, criterion and sort builders, local query, paging maths and the URL codec. Row 6 adds the
  selection set operations. Other frameworks (Astro next) reuse all of it.
- **Svelte `./collection`** (`packages/svelte/src/lib/collection/`, beside `floating/`, because it is
  not a component) holds:
  - the runes model;
  - the sources;
  - the order overlay;
  - selection;
  - the internal items-mode helper;
  - re-exports of core's builders, codec and types, so apps import from one place.
- **Svelte `./virtual`** (`packages/svelte/src/lib/virtual/`) holds the TanStack binding and its
  window maths.
  - It is the only module that imports `@tanstack/svelte-virtual`.
  - It is not exported from the svelte root `index.ts`, so the root never pulls in the peer.
  - DataView declares a peer-free `DataViewVirtualizer` interface that `/virtual` implements.
- **Subpaths and budgets:**
  - svelte: `./collection`, `./table`, `./data-view`, `./pagination`, `./filter-bar`, `./virtual`;
  - core: `./collection`;
  - each has dev and `publishConfig` exports, and a budget per export.

### Core `./collection` (`port/collection-core`)

- **`types.ts`:**
  - `CollectionKey = string | number`, the single key type, which matches `SortableId`;
  - `CollectionEntry<Item> { item, key, index }`, where `index` is the position in the source
    (server offset included), used to break sort ties;
  - `SortDirection`;
  - `SortKey<Id> { id, direction }`;
  - `CollectionQuery<Values, SortId> { criteria, sort: SortKey[], page, pageSize }`;
  - `CollectionPage<Item> { items, total }`;
  - `CollectionResult<Item> { entries, total, page, pageSize, pages, from, to }`;
  - `CollectionSnapshot`;
  - `CriterionValue`, a JSON-safe value.
- **`entries.ts`:** `createEntries(items, key, offset = 0)` is the one entry builder. It throws on:
  - keys that are not strings or numbers;
  - blank strings;
  - non-finite numbers;
  - duplicates, with stable messages.

  This merges uikit-old's `createEntries` and `createDataTableEntries`.

- **`criteria.ts`:** builders, each returning a definition
  `{ kind, label, defaultValue, active(v), match(item, v), encode?, decode?, options? }`:
  - `searchCriterion({ label, value: accessor | accessor[], normalize? })`:
    - the default is `''`;
    - an accessor may return a string, a string array or nothing;
    - it matches a case-insensitive substring of any accessor's value.
  - `selectCriterion({ label, value, options, multiple?, match? })`:
    - the default is `null`, or `[]` when `multiple` is set;
    - a multiple select matches when any selected value equals the item's value;
    - an array-valued accessor matches when the arrays intersect;
    - option values are scalars.
  - `booleanCriterion({ label, value })`: the default is `null`, meaning any.
  - `rangeCriterion({ label, value })`:
    - the default is `{}`, with optional `min` and `max`, both inclusive;
    - a non-number item value fails while the range is active.
  - `customCriterion({ label, defaultValue, match(item, v), active?, options?, encode?, decode? })`.
  - Helpers: `matchesCriteria(item, definitions, values)` (AND) and
    `activeCriteria(definitions, values)`.
- **`sort.ts`:**
  - `sortBy({ label, value, compare? })`;
  - `compareValues`, which puts nullish values last, compares numbers and Dates numerically and
    everything else with `localeCompare`;
  - `sortEntries(entries, definitions, keys)`, which chains the keys in order and breaks ties by
    `index` so the sort is stable. An unknown id throws.
- **`page.ts`:**
  - `pageCount(total, pageSize)`, which is at least 1 and returns 1 for `Infinity`;
  - `clampPage`;
  - `pageResult(entries, total, page, pageSize)`;
  - `pageItems(page, pages, { siblings = 1, boundaries = 1 })`, which returns `(number | 'gap')[]`
    for Pagination;
  - `assertPage` and `assertPageSize`, which throw `CollectionError` (`invalid-page`,
    `invalid-page-size`).
- **`local.ts`:** `queryLocal({ items, key, criteria, sort, query })` runs entries, then filter, then
  stable sort, then the clamped page. This is the built-in source's whole logic.
- **`url.ts`:**
  - `toSearchParams(query, { criteria, sorts?, pageSize?, prefix? })`:
    - search → `q=text`;
    - single select → `city=Stockholm`;
    - multiple select → repeated `city=` parameters;
    - boolean → `true` / `false`;
    - range → `min..max`, with either side optional;
    - custom → its `encode`, and it is skipped without one;
    - sort → `sort=name,-balance`;
    - `page` and `pageSize` are omitted at their defaults;
    - `prefix` lets several collections share one URL.
  - `fromSearchParams(params, sameOptions)` returns a `Partial<CollectionSnapshot>`:
    - select values are decoded by matching `String(option.value)`, so numbers and booleans keep
      their types;
    - unknown sort ids, non-numbers and non-positive pages are dropped silently.

### Svelte model (`port/collection`)

```ts
const accounts = createCollection({
	key: (account) => account.id,
	source: localSource(() => data.accounts),
	criteria: {
		q: searchCriterion({ label: 'Search', value: [(a) => a.name, (a) => a.owner?.city] }),
		city: selectCriterion({ label: 'City', value: (a) => a.city, options, multiple: true }),
		active: booleanCriterion({ label: 'Active', value: (a) => a.active }),
		balance: rangeCriterion({ label: 'Balance', value: (a) => a.balance })
	},
	sort: { balance: sortBy({ label: 'Balance', value: (a) => a.balance }) },
	pageSize: 20
});
// <input bind:value={accounts.query.criteria.q}>
```

**Sources.** Each source resolves to one internal loader shape.

- `localSource(getter)` runs `queryLocal` inside a `$derived`. It needs no effects, so it works at
  module scope and on the server.
- A loader `(query, signal, cause) => Promise<CollectionPage>` is the client source.
- `externalSource({ initial: CollectionPage & { query, revision? }, onquery(intent) })` is the
  external source.
  - `intent` is `{ query, previous, cause, revision }`.
  - The model's request counter is the revision.
  - `reconcile(page)` drops a page whose revision is older than the latest intent.
  - Otherwise it applies the page and its query, and records that query as committed so no new
    intent is emitted. A key comparison replaces uikit-old's `reconciling` flag.

**Query.** `query.svelte.ts` holds `criteria` and `sort` as deep `$state`, and `pageSize` as
`$state`.

- `page` is an accessor. The stored page remembers the criteria-and-sort key it was set under, and
  reads 1 once that key changes, so the page reset is derived, atomic and SSR-safe.
- The key is a `JSON.stringify` of `$state.snapshot(criteria)` and `sort`, which works because
  criteria values are JSON-safe.
- Setting `pageSize` resets the page.
- Invalid values throw.

**Async runner** (`loader.svelte.ts`). For client and external sources the model creates one
`$effect`, so the model must be created in a component's script or inside `$effect.root`; the docs
say so. The effect reads the snapshot of the requested query plus a refresh token.

- **Client:**
  1. abort the previous `AbortController` and start a new one;
  2. set the status to `loading`, or to `refreshing` for a refresh after a settled result;
  3. call the loader with a plain snapshot;
  4. ignore any result or error whose signal has been aborted;
  5. validate the response;
  6. if the requested page is past the last page, set `query.page` to the last page, which reruns
     the effect; otherwise apply the page.
- **External:** emit `onquery`. A rejection from the latest intent sets `error`.

`destroy()` aborts the request in flight. A client source with no `initial` is `idle` on the server.
This replaces uikit-old's generation counter, `mount` reference counting and listener arrays.

**Members:**

- `query`;
- `result`;
- `status`, `error`, `settled` and `cause`;
- `active`;
- `definitions`;
- `refresh()`, `reset(ids?)`, `snapshot()`, `restore(snapshot)`, `reconcile(page)` and `destroy()`;
- `canReorder` and `reorder(intent, apply)`.

**Order overlay** (`order.svelte.ts`). This is a manual order of keys over the current page.

- `reorder` applies the overlay at once, awaits `apply`, and restores the previous overlay when
  `apply` throws or rejects. It rethrows so the sortable reports the error.
- The overlay clears when the query changes, a page is applied, or `reconcile` runs.
- `canReorder` is false while `query.sort` is non-empty or the status is `loading` or `refreshing`.

**`from-items.svelte.ts`** (internal). It builds a local model from a component's `items`, `key` and
column sorts, with `pageSize: Infinity`. Table and DataView call it when they get `items` instead of
`collection`.

### Pagination (`port/pagination`)

- **Root:** `<nav data-ui-pagination aria-label={labels.nav}>` holding a
  `<ul data-ui-pagination-list>`.
- **Items:**
  - previous and next (`data-ui-pagination-previous` and `-next`), disabled at the ends;
  - the page items from core `pageItems`. The current page has `aria-current="page"` and
    `data-current`, and each page is named `labels.page(n)`;
  - an `aria-hidden` gap item (`data-ui-pagination-gap`).
- **Optional parts:**
  - `status` (`data-ui-pagination-status`, with `labels.status({ page, pages, from, to, total })`);
  - `pageSizes` renders a kit Select (`data-ui-pagination-page-size`, `labels.pageSize`), and
    choosing a size resets the page.
- **Props:** `collection`, or standalone bindable `page` with `pages` (a union type); `disabled`;
  `onpagechange({ page, previousPage })`.
- **`href(page)`:** renders links in place of buttons. Ends get `aria-disabled` and no `href`, and
  Pagination does not change the page itself, because the router drives an external source.
- **Structural CSS** (`pagination.css`): the list is a wrapping flex row.

### Table (`port/table`)

- **Props:**
  - `DataDrivenAuthoring` over `collection`, or over `items` with `key`;
  - `columns: TableColumn<Item, Id>[]`, where a column is
    `{ id, header, value(item), align?, sort?: true | sortId, rowHeader? }`;
  - a name: `caption` (`SnippetOrLabel`), or `AccessibleName`;
  - snippets `cell(item, column, context)` and `empty({ columnCount })`;
  - `rowAttributes(item, context)` and `cellAttributes(item, column, context)`;
  - `onrowactivate(item, context, event)` and `rowLabel(item)`, which defaults to `String(key)`;
  - `density` (`data-density`);
  - `labels` (`empty`, `activateRow(name)`).
- **Markup:**
  - The root is `<table data-ui-table data-status>`.
  - It is `aria-busy` while loading or refreshing.
  - When the page shows fewer rows than the total, it sets `aria-rowcount` and each row's
    `aria-rowindex`.
  - Header cells are `<th scope="col" data-ui-table-header data-align>`.
  - A sortable header holds `<button data-ui-table-sort>` with an `aria-hidden`
    `data-ui-table-sort-indicator`. The header of `query.sort[0]` gets `aria-sort` and `data-sort`.
    A press sets `[{ id, direction }]`, toggling ascending and descending.
  - Rows carry `data-key` and `data-activatable`.
  - The activation button is `data-ui-table-activate`.
  - The empty row is `data-ui-table-empty`.
- **Files:**
  - `Table.svelte`;
  - `TableHead.svelte`;
  - `TableRow.svelte`;
  - `columns.ts` (validation, resolving the sort, and the activation filter);
  - `types.ts`.
- **Structural CSS** (`table.css`): the activation button is visually hidden unless it has
  `:focus-visible`.

### DataView (`port/data-view`)

- **Props:**
  - `DataDrivenAuthoring` over `collection`, or over `items` with `key`;
  - the required `item(item, context)` snippet. The context holds `key`, `index`, `count`, `layout`,
    and `selected` and `disabled` from `SelectableItemState`;
  - `listProps` with a required `AccessibleName`, as in Tabs;
  - bindable `layout = 'list'`, `toggle = false` and `onlayoutchange({ layout, previousLayout })`;
  - snippets `empty({ layout })` and `placeholder`;
  - `itemAttributes(item, context)`, the counterpart of uikit-old's `itemAttachment`;
  - `itemLabel(item)`;
  - `reorderable?: boolean | { pointer?: 'handle' | 'item' }`, with `onreorder(event)` and
    `onreordererror`;
  - `labels` (`toggle`, `list`, `grid`, `empty`, `reorder(name)`).
- **Markup:** a root `<div data-ui-data-view data-layout data-status>` holding:
  - an optional ToggleGroup (`type="single"`, `required`, `data-ui-data-view-toggle`);
  - `<div role="list" data-ui-data-view-list data-layout>`;
  - items `<div role="listitem" data-ui-data-view-item aria-posinset aria-setsize data-key>`;
  - an empty listitem `data-ui-data-view-empty`;
  - a reorder handle `data-ui-data-view-handle`.

  Both layouts use `role="list"` / `role="listitem"` elements, so the virtual grid in row 8 can add
  spacers without invalid `<ul>` children.

- **Reorder** (`data-view-reorder.svelte.ts`) follows the shape of `TabsReorder`:
  - `createOrderController` reads the current entry keys, and its `move` calls the model's
    `reorder(intent, onreorder)`;
  - `createSortable` uses `layout: 'wrapped'` in grid, `disabled: !collection.canReorder`, and the
    item label;
  - handles provide keyboard pickup and the sortable's announcements;
  - `data-reorderable` is set on the root.
- **Structural CSS** (`data-view.css`):
  - list: `display: flex; flex-direction: column`;
  - grid:
    `display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--ui-data-view-min-item-width, 16rem)), 1fr))`.

### Selection (`port/collection-selection`)

- **Core `selection.ts`:**
  - `toggleKey(set, key, on)`;
  - `setKeys(set, keys, on)`;
  - `rangeKeys(orderedKeys, anchor, target)`;
  - `selectionState(selected, eligible)`, which returns `'none' | 'some' | 'all'`.
- **Model `selection.svelte.ts`:** `createCollection({ selection: { selectable?, value?, onchange? } })`.
  - `collection.selection` exposes `keys`, `anchor`, `has(key)`, `eligibility(item)` (`true`, or
    `false` or a reason), `toggle(key, on, { range })`, `togglePage(on)`, `clear()` and
    `pageState`.
  - `onchange(next, { reason: 'row' | 'range' | 'page' | 'clear', key? })` reports changes.
  - Without `value` the model keeps a `$state.raw` set.
  - Keys of vanished items are not pruned, because a server page may simply not include them.
- **`selection-input.ts`:** one handler for the checkboxes. Shift+click, and Shift+Space on keydown
  (with `preventDefault`), select the range. After any change event, `checked` is set back from
  `has(key)` after a `tick()`, so a rejected or deferred controlled proposal stays authoritative.
- **Table:**
  - `selection` prop (default false);
  - a `<th data-ui-table-select-all>` Checkbox with `indeterminate`, disabled when no row is
    eligible;
  - a `<td data-ui-table-select>` Checkbox named `labels.selectRow(name)`, or
    `labels.selectRowUnavailable(name, reason)`, with `data-unavailable`;
  - the empty row's `colspan` includes the column;
  - `data-selected` on rows.
- **DataView:** `selection` prop (default false), a `data-ui-data-view-select-all` Checkbox above
  the list, a per-item `data-ui-data-view-select` Checkbox, and the same labels.
- **Items mode:** both components take bindable `selected`, plus `selectable` and
  `onselectionchange`, and forward them into the internal model.

### FilterBar (`port/filter-bar`)

- **Root:** `<search data-ui-filter-bar>`, with a required `AccessibleName` and `collection`.
  - `criteria?: Id[]` sets the subset and its order.
  - Snippets: `criterion(context)` for custom criteria, where `context` is
    `{ id, definition, value, set, reset }`; and `actions`.
  - Props: `sort = true`, `summary = true` and `debounce`.
  - `labels`: `any`, `min`, `max`, `clear(label)`, `reset`, `sort`, `sortDefault`,
    `sortOption(label, direction)`, `results(total)`, and `value(...)` for chip names.
- **Search** is a kit `Input type="search"` (`data-ui-filter-bar-search`), named by the criterion's
  label. It keeps local text and writes it to the query after `debounce`, and resyncs when the query
  changes from outside.
- **Boolean** is an inline kit Checkbox (`data-ui-filter-bar-toggle`): checked means `true` and
  unchecked means `null`.
- **Chip criteria** (`FilterBarCriterion.svelte`) use a `data-ui-filter-bar-criterion` root with
  `data-kind` and `data-active`.
  - The trigger (`data-ui-filter-bar-trigger`) is named for the criterion and its value, such as
    `City: Stockholm, Malmo`.
  - The panel is a Popover with `autoFocus={false}` and a `data-ui-filter-bar-panel` section named
    like the trigger. It shows:
    - single select: `aria-pressed` option buttons (`data-ui-filter-bar-option`), with `labels.any`
      first; pressing one closes the panel;
    - multiple select: a kit CheckboxGroup, and the panel stays open;
    - range: two kit number Inputs;
    - custom with `options`: the same as select;
    - custom without: the `criterion` snippet.
  - The clear button (`data-ui-filter-bar-clear`) renders an `aria-hidden` `×`, as Tag does, and is
    named `labels.clear(label)`. It focuses the trigger before resetting.
- **Sort** is a kit Select (`data-ui-filter-bar-sort`) offering every sort id with both directions,
  plus a placeholder `labels.sortDefault` that clears the sort.
- **Reset** (`data-ui-filter-bar-reset`) shows while anything is active.
- **Summary** is an `<output data-ui-filter-bar-summary>` with `announcementAttributes()`, mounted
  before its text changes.
- **Structural CSS** (`filter-bar.css`): a wrapping flex row.

### Virtualisation (`port/virtual`)

- **Peer setup:** `@tanstack/svelte-virtual` is:
  - added to the `pnpm-workspace.yaml` catalog, at the latest 3.x (uikit-old pinned 3.13.36);
  - a devDependency of `packages/svelte` and `apps/svelte-storybook`;
  - an optional peer in `packages/svelte/package.json` (`peerDependencies` plus
    `peerDependenciesMeta`).

  `scripts/size.mjs` already treats peers as external.

- **`createVirtualizer({ estimateSize(index, layout), overscan?, initialRect?, initialOffset?, threshold = 200 })`**
  returns a `DataViewVirtualizer`.
  - Its threshold must be a non-negative integer.
  - `bind(options)` returns a binding with `window`, `root`, `measure(index)`, `update` and
    `destroy`.
  - Binding a second time while one binding is live throws.
  - Its `rangeExtractor` keeps the focused index in the range.
  - It constructs without browser globals, and with `initialRect` it publishes a range on the
    server.
  - `window.ts` holds the window and spacer maths: the space before, between and after.
- **DataView side** (`data-view-virtual.svelte.ts`). The view virtualises when:
  - the item count is above the threshold;
  - it is not reorderable;
  - it is mounted, or `initialRect` is set.

  It remembers the focused key from `focusin` and `focusout`, renders the pinned item with an
  interior spacer, and rebinds when the layout switches. One virtualizer therefore serves both
  layouts.

- **Grid** (`grid-rows.ts`): rows exist only as index maths.
  - Items stay direct children of the grid, keyed by item key.
  - Full-width spacers (`grid-column: 1 / -1`) stand in for hidden rows.
  - The column count is read from the computed `grid-template-columns` through core
    `observeResize`.
  - The first item of each row is measured.

  Regrouping therefore never remounts an item, and focus and input state survive without uikit-old's
  focus-restore code.

- **Markup:**
  - `data-virtual` is set on the list;
  - spacers are `data-ui-data-view-spacer` with `role="none"`, `aria-hidden`, and `data-position`
    `before`, `between` or `after`.
- **Structural CSS:** the virtual list scrolls (`overflow: auto; overscroll-behavior: contain`) and
  spacers ignore the pointer. The block size is the theme's.

### Decisions made in this plan

These are settled; say if any should change.

1. **Placement.** Pure functions go in core `./collection`; the runes model in svelte
   `./collection`, under `lib/collection/` rather than `components/`; `/virtual` is svelte-only
   and stays out of the root index.
2. **Eight PRs instead of about five.** Five would put Table, DataView and FilterBar, each
   carrying selection, well past 1150 lines.
3. **Page reset is derived.** The stored page is tied to the criteria-and-sort key, so no effect
   resets it and the server renders the right page. `result.page` is the clamped page;
   `query.page` the requested one.
4. **Reorder is DataView only** (uikit-old's DataTable had none), disabled while sorted or
   loading; a reorderable view declines virtualisation instead of throwing.
5. **DataView markup.** `role="list"` / `role="listitem"` divs for both layouts, one `item`
   snippet that gets `layout`, and a structural grid minimum of
   `--ui-data-view-min-item-width` (16rem).
6. **FilterBar is a named `<search>`, not a toolbar.** A toolbar's arrow-key roving fights text
   inputs. Single select closes on a choice, multiple select uses CheckboxGroup, boolean is an
   inline Checkbox, and chips are not Tags because they need a popover trigger.
7. **Sort header name.** A sort button is named by its header text; the state comes from
   `aria-sort`. uikit-old put "not sorted" in the name.
8. **One virtualizer per DataView**, with `threshold` and `initialRect`, replaces uikit-old's
   automatic policy and its explicit per-view virtualizers; grid rows exist only as index maths.
9. **Errors.** Every validation failure is a `CollectionError` whose `code` is a union, so apps and
   tests match on the code (GENERAL-3).

## Rules check

AGENTS.md has no numbered `P#` rules, so its sections count as `[review]` rules by file and topic.

**General rules that apply to every task:**

- **GENERAL-13:** blank lines after blocks, declarations at the top of their scope, and a lone
  return.
- **GENERAL-14:** no comments inside function bodies. Svelte markup and CSS comments explain
  behaviour at block level only.
- **GENERAL-15:** every exported interface, type and component has a doc comment. The docs
  generator already fails on a missing description.
- **GENERAL-16:** about 400 lines per file in every language. The model is split into query,
  loader, sources, order and selection files. DataView's reorder and virtual glue live in their
  own `.svelte.ts` files.
- **GENERAL-17:** shared test fixtures, such as the sample items and a mounted host per
  component, rather than repeated setup.
- **GENERAL-18** `[manual]`: every behaviour ships with the browser or unit test named in its
  task's done-when, and each task's carried-over uikit-old cases are written to fail without the
  code.
- **GENERAL-19 and GENERAL-20:** tests assert rendered markup, ARIA and model state, never
  internals. No retries or skips. Timing tests use a promise gate, as `Tabs.reorder.svelte.test.ts`
  does since #73, never a sleep.

**General rules for specific tasks:**

- **GENERAL-1:**
  - empty collections, an out-of-range page (clamped), an empty search, open-ended ranges, and
    zero or negative page sizes (rejected);
  - selection with no eligible rows;
  - a virtual window over an empty or shrinking list.
- **GENERAL-2:**
  - a failing loader sets `status: 'error'` and keeps the error on `result.error`; it is never
    swallowed;
  - a rejected `onreorder` rolls back and calls `onreordererror`;
  - invalid keys, columns and pages throw.
- **GENERAL-3:** validation throws `CollectionError` whose `code` is the `CollectionErrorCode`
  union defined in T1.1, so callers and tests match on it.
- **GENERAL-4:**
  - every request owns an `AbortController`, aborted when superseded and on `destroy()`;
  - debounce timers, sortable controllers and the TanStack virtualizer are released in their
    attachment or effect cleanup.
- **GENERAL-5:** the only concurrency is async loads. A revision counter drops stale responses,
  and the external source drops stale revisions, so no response writes to a newer query.
- **GENERAL-6:**
  - `CollectionStatus`, `DataViewLayout`, the criterion `kind`, `SortDirection` and
    `CollectionErrorCode` are string-literal unions;
  - standalone Pagination versus model mode is a discriminated union.
- **GENERAL-7:** Pagination's `href(page)` result is passed to Svelte's attribute binding, which
  escapes it, never concatenated into markup.
- **GENERAL-10:** `fromSearchParams` parses with `URLSearchParams` and per-kind decoders. It never
  evaluates input, and it ignores malformed values instead of throwing.
- **GENERAL-11** `[manual]`: `@tanstack/svelte-virtual` as an optional peer, plus a
  devDependency for tests and Storybook. Answered: the user agreed to it in #64 ("virtualisation
  at `/virtual` behind the optional peer").
- **GENERAL-21** `[manual]`: no change, because every export is new and nothing existing changes
  signature.

**AGENTS.md rules:**

- **Headless:**
  - parts and state are in contracts, checked by `expectContract`;
  - nested kit components (Checkbox, Select, ToggleGroup, Popover) keep their own contracts;
  - components set no classes of their own.
- **Structural CSS:** layout direction and grid tracks, hidden activation text, and the virtual
  scroll container and spacers, all in `@layer uikit-structure`, one file per component. Layout
  works with no theme.
- **Ship cost:**
  - pure logic is on core `./collection`;
  - the model is on its own subpath;
  - the TanStack peer is reachable only from `./virtual`, which is absent from the root index;
  - there are no runtime dependencies;
  - every entry has a budget, and FilterBar's PR explains its size (it composes Popover,
    CheckboxGroup, Select, Checkbox and Input).
- **Collection authoring:**
  - Table, DataView and FilterBar build levels 1 and 2 through `DataDrivenAuthoring`;
  - behaviour (keys, selection, order, sort, paging) is driven by the model, never by the data
    prop, so level 3 stays glue;
  - uikit-old's manual compound parts are not ported, pending the open question.
- **Storybook:** one inline stories file each for Table, DataView, Pagination and FilterBar.
  Virtualisation stories live in `DataView.stories.svelte`. Every story is themed in both
  `themes/minimal/` (the default) and `themes/upwell/`.
- **Generated docs:** run `just docs` in every PR, and describe every member of the model and of
  `/virtual`.

**User rules:**

- **PR size:** about 500–1000 code lines per PR, with tests, docs, md, test hosts and lockfiles
  excluded. The count goes in each PR body.
- **GitHub stacks:** the eight PRs are one stack.
- **Worktrees:** new worktrees go beside the project in `/home/tosic-killer/dev/uikit-worktrees/`.

## Stacks

- **Stack 1**: base `port/collection`
  1. `port/pagination`: T3
  2. `port/table`: T4
  3. `port/data-view`: T5
  4. `port/collection-selection`: T6
  5. `port/filter-bar`: T7
  6. `port/virtual`: T8
- **No branch**: T1, T2

## Files to touch

- **Core:**
  - `packages/core/src/collection/` (`types.ts`, `entries.ts`, `criteria.ts`, `sort.ts`, `page.ts`,
    `local.ts`, `url.ts`, `selection.ts`, `index.ts`, and their tests);
  - `packages/core/src/index.ts`;
  - `packages/core/package.json` (`./collection` export).
- **Svelte model:** `packages/svelte/src/lib/collection/` (`collection.svelte.ts`, `query.svelte.ts`,
  `loader.svelte.ts`, `sources.ts`, `order.svelte.ts`, `selection.svelte.ts`, `selection-input.ts`,
  `from-items.svelte.ts`, `types.ts`, `index.ts`, tests and hosts).
- **Svelte virtual:** `packages/svelte/src/lib/virtual/` (`virtualizer.ts`, `window.ts`, `index.ts`,
  tests).
- **Components:** `packages/svelte/src/lib/components/{table,data-view,pagination,filter-bar}/`.
- **Contracts:** `contract/components/{table,data-view,pagination,filter-bar}.json`.
- **Package wiring:**
  - `packages/svelte/src/lib/index.ts` (everything except `virtual`);
  - `packages/svelte/package.json` (exports, optional peer, devDependency);
  - `pnpm-workspace.yaml` (catalog);
  - `size-budget.json`;
  - `pnpm-lock.yaml`.
- **Storybook:**
  - `apps/svelte-storybook/package.json` (TanStack devDependency);
  - `apps/svelte-storybook/stories/components/{Table,DataView,Pagination,FilterBar}.stories.svelte`;
  - `apps/svelte-storybook/themes/minimal/` and `themes/upwell/`: `{table,data-view,pagination,filter-bar}.css`,
    each imported in that theme's `index.css`;
  - `apps/svelte-storybook/themes/upwell/hover.test.ts` and `hover-fixture.svelte`.
- **Generated:** `packages/svelte/docs/`.

## Open questions

- **Port uikit-old's manual compound parts now, or drop them until an issue needs them?** (user)
  The parts are `Table.Caption`, `Table.Row`, `Table.Cell` and the rest; FilterBar's
  `FilterBarGroup`, `FilterBarActions`, `FilterBarReset` and `FilterBarSummary`; and the plain
  `List` and `Grid` wrappers. The plan drops them, because AGENTS.md adds this authoring level only
  for a need filed as an issue: props and snippets produce the same markup, a hand-written
  `<table data-ui-table>` styles the same, and adding them later is glue over the same model.
  Porting them follows the "keep uikit-old's power" preference and costs about 400 code lines and a
  ninth PR. Answered: drop them in this row and track them in #87 (lead's call, delegated by
  the user): AGENTS.md wants a concrete need first, and the model-driven internals keep adding them
  cheap.
- **Should async sources load when the model is created, or when the first view mounts?** (user)
  The plan loads on creation, through one effect, so a model with a client or external source must
  be created in a component script or under `$effect.root`; local sources work anywhere. Loading on
  first mount, as uikit-old did, lets an async model live at module scope, but nothing loads until
  a view renders it, and the mount counting comes back. Answered: load on creation (lead's call,
  delegated by the user): no mount bookkeeping, SSR-safe, and simpler internals with the same
  features.
- **Select-all scope** (user). Answered: current page only. Select-all covers the eligible rows of
  the current page and keeps selections on other pages, as uikit-old did. No "select all N
  matching" mode.
- **Selections of rows that disappear** (user). Answered: keep them. A selected key stays selected
  when its row is filtered out, paged away or removed, and it is never pruned.
- **Pagination scope** (user). Answered: numbered pages with gaps plus optional `href` links, in
  addition to previous, next and "Page X of Y".
- ~~**GENERAL-11, the `@tanstack/svelte-virtual` optional peer**~~. Answered: agreed in #64.

## Tasks

Each open task is one PR, on its own branch from `## Stacks`. T1 and T2 are built and in review as
#88, #89 and #90, which are the base of this stack, so they sit under **No branch** there. Every
branch gets a worktree beside the project, `/home/tosic-killer/dev/uikit-worktrees/<branch, / replaced by +>`
(for example `…/uikit-worktrees/port+pagination`), created from the branch below it.

Task order is the order of the stack: T3, T4, T5, T6, T7, T8. T4, T5 and T7 need only T3, so they
may be built side by side once its review passed; the lead then restacks the branches in the order
above and reconciles the shared list files (package exports, `index.ts`, `size-budget.json`, the
theme `index.css` files and the hover test) when rebasing. Every new PR joins GitHub stack #91.

Shared rules for every step:

- **Code shape:** GENERAL-13, 14, 15 and 16 apply to every file. Every exported type and function
  has a doc comment; no comments inside function bodies; files stay under about 400 lines.
- **Tests:** GENERAL-17, 19 and 20. Tests assert outcomes (values, markup, ARIA), share fixtures,
  and never sleep, retry or skip. Errors are matched on `code`, never on the message.
- **Commands:** core tests run with `pnpm --filter @tosic/uikit-core exec vitest run <file>`;
  svelte tests with `pnpm --filter @tosic/uikit-svelte exec vitest run <file>`; type checks with
  `pnpm --filter <package> check`. A task's done-when also runs `just check test`.
- **Nothing is committed by an implementer.** The lead commits each task and opens its PR.

### T1 — Core collection functions

- [x] **T1 — Core collection functions** (GENERAL-1, 3, 6, 10; AGENTS.md: ship cost) — branch:
      `port/collection-core`; estimate: about 700 code lines; done when: every step is ticked,
      `node scripts/size.mjs` passes and `just check test` passes.
      Carries over from uikit-old `controller.svelte.test.ts` and `DataTable.svelte.test.ts`: nested
      optional values read without throwing (now through accessors); search and select combined before
      sort and paging; the `active` list; stable sort with nulls last; an out-of-range page clamped;
      the key validation cases (blank, duplicate, non-finite, non-scalar).
  - [x] **T1.1 — Contract: types, errors and stubs** — tier: standard (the mapped and
        conditional generics need judgment); files: `packages/core/src/collection/types.ts`,
        `errors.ts`, and stub bodies (`throw new Error('not implemented')`) in `entries.ts`,
        `criteria.ts`, `sort.ts`, `page.ts`, `local.ts`, `url.ts`; copy: the doc-comment style of
        `packages/core/src/files/policy.ts`; adds, exactly:
    - `types.ts`:
      - `type CollectionKey = string | number`
      - `type SortDirection = 'ascending' | 'descending'`
      - `type SortKey<Id extends string = string> = { id: Id; direction: SortDirection }`
      - `type CriterionScalar = string | number | boolean | null`
      - `type CriterionValue = CriterionScalar | readonly CriterionValue[] | { readonly [key: string]: CriterionValue | undefined }`
      - `type CollectionEntry<Item> = { item: Item; key: CollectionKey; index: number }`, where
        `index` is the item's position in its source (the server offset included), used to break
        sort ties
      - `type CollectionQuery<Values extends Record<string, CriterionValue> = Record<string, CriterionValue>, SortId extends string = string> = { criteria: Values; sort: SortKey<SortId>[]; page: number; pageSize: number }`
      - `type CollectionSnapshot<Values, SortId> = CollectionQuery<Values, SortId>` (a plain copy)
      - `type CollectionPage<Item> = { items: readonly Item[]; total: number }`
      - `type CollectionResult<Item> = { entries: CollectionEntry<Item>[]; total: number; page: number; pageSize: number; pages: number; from: number; to: number }`,
        where `from` and `to` are one-based positions of the first and last shown entry, both 0
        when empty
    - `errors.ts`:
      - `type CollectionErrorCode = 'invalid-key' | 'duplicate-key' | 'invalid-page' | 'invalid-page-size' | 'unknown-sort' | 'reserved-criterion' | 'invalid-response' | 'invalid-column' | 'duplicate-column' | 'invalid-threshold' | 'virtualizer-bound'`
        (the later tasks use the last five)
      - `class CollectionError extends Error { readonly code: CollectionErrorCode; constructor(code: CollectionErrorCode, message: string) }`
        with `name = 'CollectionError'`
    - `criteria.ts` types:
      - `type CriterionKind = 'search' | 'select' | 'boolean' | 'range' | 'custom'`
      - `type CriterionOption<Value extends CriterionScalar = CriterionScalar> = { value: Value; label: string }`
      - `type RangeValue = { min?: number; max?: number }`
      - `type Accessor<Item, Value> = (item: Item) => Value`
      - `type CriterionDefinition<Item, Value extends CriterionValue, Kind extends CriterionKind = CriterionKind>`
        with `kind`, `label`, `defaultValue`, `multiple?: boolean`,
        `options?: readonly CriterionOption[]`, and the methods (method syntax, so they stay
        bivariant) `active(value: Value): boolean`, `match(item: Item, value: Value): boolean`,
        `encode?(value: Value): string[]`, `decode?(values: readonly string[]): Value | undefined`
      - `type CriterionDefinitions<Item> = Record<string, CriterionDefinition<Item, CriterionValue>>`
      - `type CriteriaValues<Definitions> = { -readonly [Id in keyof Definitions]: Definitions[Id] extends CriterionDefinition<any, infer Value> ? Value : never }`
      - `type ActiveCriterion = { id: string; kind: CriterionKind; label: string; value: CriterionValue }`
    - `sort.ts` types: `type SortDefinition<Item> = { label: string; value?: Accessor<Item, unknown>; compare?: (a: Item, b: Item) => number }`
      and `type SortDefinitions<Item> = Record<string, SortDefinition<Item>>`
    - the function signatures of T1.2 to T1.7, with stub bodies;

    done when: `pnpm --filter @tosic/uikit-core check` passes.

  - [x] **T1.2 — `createEntries`** — tier: junior; depends on: T1.1; files:
        `packages/core/src/collection/entries.ts`, `entries.test.ts`; copy: the test style of
        `packages/core/src/files/policy.test.ts`; adds:
        `createEntries<Item>(items: readonly Item[], key: (item: Item, index: number) => CollectionKey, offset = 0): CollectionEntry<Item>[]`,
        with `index = offset + position`; tests:
    - `[{id:'a'},{id:'b'}]`, key `i => i.id` → `[{ item, key: 'a', index: 0 }, { item, key: 'b', index: 1 }]`
    - offset `20` → indexes `20, 21`
    - a key `{}` → `CollectionError` code `invalid-key`
    - a key `'  '` → `invalid-key`
    - a key `NaN` or `Infinity` → `invalid-key`
    - keys `'a', 'a'` → `duplicate-key`
    - keys `1` and `'1'` → no error (different keys)
    - `[]` → `[]`

    done when: `pnpm --filter @tosic/uikit-core exec vitest run src/collection/entries.test.ts`
    passes.

  - [x] **T1.3 — Criterion builders** — tier: junior; depends on: T1.1; files:
        `packages/core/src/collection/criteria.ts`, `criteria.test.ts`; adds:
    - `searchCriterion<Item>(options: { label: string; value: Accessor<Item, string | readonly string[] | null | undefined> | readonly Accessor<Item, string | readonly string[] | null | undefined>[]; normalize?: (text: string) => string }): CriterionDefinition<Item, string, 'search'>`:
      default `''`; `normalize` defaults to `text.trim().toLocaleLowerCase()`; active when the
      normalized text is not empty; matches when any accessor value, normalized, contains it;
      `encode(v) = v ? [v] : []`, `decode(values) = values[0]`
    - `selectCriterion` with two overloads:
      `selectCriterion<Item, Value extends CriterionScalar>(options: { label: string; value: Accessor<Item, Value | readonly Value[] | null | undefined>; options: readonly CriterionOption<Value>[]; multiple?: false; match?: (itemValue: Value, selected: Value) => boolean }): CriterionDefinition<Item, Value | null, 'select'>`
      and the same with `multiple: true` returning `CriterionDefinition<Item, Value[], 'select'>`.
      Default `null` (or `[]`); active when not `null` (or non-empty); an array-valued item
      matches when any element matches; `match` defaults to `===`; `encode` maps the values with
      `String`; `decode` keeps the options whose `String(option.value)` is in the values, so
      numbers and booleans keep their types, and returns `undefined` when none match
    - `booleanCriterion<Item>(options: { label: string; value: Accessor<Item, boolean | null | undefined> }): CriterionDefinition<Item, boolean | null, 'boolean'>`:
      default `null` (any); `encode` → `['true']` or `['false']`; `decode` accepts only those two
    - `rangeCriterion<Item>(options: { label: string; value: Accessor<Item, number | null | undefined> }): CriterionDefinition<Item, RangeValue, 'range'>`:
      default `{}`; active when `min` or `max` is a number; bounds are inclusive; a non-number item
      value fails while active; `encode` → `['<min>..<max>']` with an empty side left blank;
      `decode` reads `a..b`, keeps finite numbers, and returns `undefined` when both sides are
      empty or invalid
    - `customCriterion<Item, Value extends CriterionValue>(options: { label: string; defaultValue: Value; match: (item: Item, value: Value) => boolean; active?: (value: Value) => boolean; options?: readonly CriterionOption[]; encode?: (value: Value) => string[]; decode?: (values: readonly string[]) => Value | undefined }): CriterionDefinition<Item, Value, 'custom'>`:
      `active` defaults to `JSON.stringify(value) !== JSON.stringify(defaultValue)`
    - `matchesCriteria<Item>(item: Item, definitions: CriterionDefinitions<Item>, values: Record<string, CriterionValue>): boolean`:
      every active criterion matches (AND)
    - `activeCriteria(definitions: CriterionDefinitions<unknown>, values: Record<string, CriterionValue>): ActiveCriterion[]`,
      in definition order

    tests, with items `{ name, city, tags: string[], active, balance, owner?: { city } }`:
    - search `'  ANN '` matches `name: 'Anna'` and not `'Bo'`; an accessor list
      `[i => i.name, i => i.owner?.city]` matches an owner city; a missing `owner` does not throw;
      `''` is inactive
    - single select `'Malmö'` matches only Malmö; multiple `['Malmö', 'Lund']` matches both; an
      array accessor `i => i.tags` matches when the tags intersect; `[]` and `null` are inactive;
      decode `['2']` with options `[{ value: 2 }]` → `2` (a number)
    - boolean `true` matches active items, `null` matches all
    - range `{ min: 10 }`, `{ max: 10 }` and `{ min: 10, max: 10 }` are inclusive; `{}` inactive;
      encode `{ max: 5 }` → `['..5']`; decode `['x..']` → `undefined`
    - custom with and without `active`; encode and decode round trip
    - `matchesCriteria` needs every active criterion; `activeCriteria` lists id, kind, label and
      value in definition order

    done when: `pnpm --filter @tosic/uikit-core exec vitest run src/collection/criteria.test.ts`
    passes.

  - [x] **T1.4 — Sorting** — tier: junior; depends on: T1.1; files:
        `packages/core/src/collection/sort.ts`, `sort.test.ts`; adds:
    - `sortBy<Item>(options: { label: string; value: Accessor<Item, unknown> } | { label: string; compare: (a: Item, b: Item) => number }): SortDefinition<Item>`
    - `compareValues(a: unknown, b: unknown): number`: both nullish (or `NaN`) → 0; only `a`
      nullish → 1; only `b` → -1; two numbers → `a - b`; two Dates → difference of `getTime()`;
      two booleans → `false` before `true`; otherwise `String(a).localeCompare(String(b))`
    - `sortEntries<Item>(entries: readonly CollectionEntry<Item>[], definitions: SortDefinitions<Item>, keys: readonly SortKey[]): CollectionEntry<Item>[]`:
      returns a new array; applies the keys in order; `descending` reverses the comparison of
      present values but nullish values stay last; ties break by `index`; an id missing from
      `definitions` throws `CollectionError` `unknown-sort`

    tests: numbers `[3, null, 1, 2]` ascending → `[1, 2, 3, null]` and descending →
    `[3, 2, 1, null]`; equal values keep source order in both directions; two keys
    (`city` ascending, then `balance` descending); a custom `compare`; Dates; `'b' > 'a'` through
    `localeCompare`; an unknown id → `unknown-sort`; the input array is not mutated. Done when:
    `pnpm --filter @tosic/uikit-core exec vitest run src/collection/sort.test.ts` passes.

  - [x] **T1.5 — Paging** — tier: junior; depends on: T1.1; files:
        `packages/core/src/collection/page.ts`, `page.test.ts`; adds:
    - `assertPage(page: number): void`: a positive integer, else `CollectionError` `invalid-page`
    - `assertPageSize(pageSize: number): void`: a positive integer or `Infinity`, else
      `invalid-page-size`
    - `pageCount(total: number, pageSize: number): number`: `Math.max(1, Math.ceil(total / pageSize))`,
      1 for `Infinity`
    - `clampPage(page: number, pages: number): number`: between 1 and `pages`
    - `pageResult<Item>(entries: CollectionEntry<Item>[], total: number, page: number, pageSize: number): CollectionResult<Item>`,
      where `entries` is the shown page: `pages = pageCount(total, pageSize)`,
      `page = clampPage(page, pages)`, `from = total === 0 ? 0 : (page - 1) * pageSize + 1`
      (`1` when `pageSize` is `Infinity`), `to = entries.length === 0 ? 0 : from + entries.length - 1`
    - `pageItems(page: number, pages: number, options?: { siblings?: number; boundaries?: number }): (number | 'gap')[]`:
      defaults 1 and 1; clamps `page`; takes the first and last `boundaries` pages and `siblings`
      on each side of `page`, sorted and unique; between two numbers more than 2 apart it puts
      `'gap'`, and exactly 2 apart it puts the missing number

    tests: `pageItems(1, 1)` → `[1]`; `(1, 5)` → `[1, 2, 'gap', 5]`; `(3, 10)` →
    `[1, 2, 3, 4, 'gap', 10]`; `(4, 10)` → `[1, 2, 3, 4, 5, 'gap', 10]`; `(5, 10)` →
    `[1, 'gap', 4, 5, 6, 'gap', 10]`; `(10, 10)` → `[1, 'gap', 9, 10]`; `(2, 3)` → `[1, 2, 3]`;
    `(12, 10)` → same as `(10, 10)`; `pageCount(0, 20)` → 1, `(41, 20)` → 3, `(5, Infinity)` → 1;
    `assertPage(0)`, `(1.5)` → `invalid-page`; `assertPageSize(0)`, `(-1)` →
    `invalid-page-size`, `(Infinity)` passes; `pageResult` with 0 total → `from 0, to 0, pages 1`.
    Done when: `pnpm --filter @tosic/uikit-core exec vitest run src/collection/page.test.ts`
    passes.

  - [x] **T1.6 — Local query** — tier: junior; depends on: T1.2, T1.3, T1.4, T1.5; files:
        `packages/core/src/collection/local.ts`, `local.test.ts`; adds:
        `queryLocal<Item>(input: { items: readonly Item[]; key: (item: Item, index: number) => CollectionKey; criteria: CriterionDefinitions<Item>; sorts: SortDefinitions<Item>; query: CollectionQuery }): CollectionResult<Item>`:
        assert the page and page size, build entries, filter with `matchesCriteria`, sort with
        `sortEntries`, clamp the page, slice it, return `pageResult`. Tests: 45 items, page size 20,
        page 3 → 5 entries, `from 41`, `to 45`; page 9 → clamped to 3; a search plus a select narrowing
        before the sort and the page; `pageSize: Infinity` → one page; the input array and query are not
        mutated (compare with a `structuredClone` taken before). Done when:
        `pnpm --filter @tosic/uikit-core exec vitest run src/collection/local.test.ts` passes.
  - [x] **T1.7 — URL codec** — tier: junior; depends on: T1.3; files:
        `packages/core/src/collection/url.ts`, `url.test.ts`; adds:
    - `type SearchParamsOptions = { criteria: CriterionDefinitions<any>; sorts?: SortDefinitions<any>; pageSize?: number; prefix?: string }`,
      where `pageSize` is the default to omit
    - `toSearchParams(query: CollectionQuery, options: SearchParamsOptions): URLSearchParams`:
      for each active criterion with an `encode`, appends every encoded value under
      `<prefix><id>`; appends `<prefix>sort` as the keys joined by `,`, each `-<id>` when
      descending, when the sort is not empty; `<prefix>page` when not 1; `<prefix>size` when not
      `options.pageSize`. A criterion id `sort`, `page` or `size` throws `CollectionError`
      `reserved-criterion`
    - `fromSearchParams(params: URLSearchParams, options: SearchParamsOptions): Partial<CollectionSnapshot>`:
      reads each criterion with `params.getAll` and its `decode`, leaving out `undefined`; parses
      the sort, dropping ids missing from `options.sorts`; keeps `page` and `size` only when they
      are positive integers. It never throws on malformed input

    tests: a round trip of every kind (search, single select with a number option, multiple select,
    boolean, a half-open range, a custom with `encode`); a custom without `encode` is left out;
    defaults are left out (empty params for the default query); `prefix: 'a.'` gives `a.q`,
    `a.sort`; `sort=name,-balance` → two keys; malformed `page=-1`, `page=x`, `size=0`, an unknown
    sort id and an unknown option are dropped; `reserved-criterion` for a criterion named `page`.
    Done when: `pnpm --filter @tosic/uikit-core exec vitest run src/collection/url.test.ts` passes.

  - [x] **T1.8 — Wiring and budgets** — tier: junior; depends on: T1.2 to T1.7; files:
        `packages/core/src/collection/index.ts`, `packages/core/src/index.ts`,
        `packages/core/package.json`, `size-budget.json`; copy: how `./files` is wired in each of
        them; adds: `export * from './<file>.js'` for every collection file in `index.ts` (types with
        `export type *` where a file has only types); `export * from './collection/index.js'` in the
        core index; a `./collection` entry in both `exports` and `publishConfig.exports`; one budget
        key `"@tosic/uikit-core <export>"` per new runtime export, set to the size `node scripts/size.mjs`
        reports × 1.05 rounded up to tens, leaving every other key untouched. Done when:
        `node scripts/size.mjs` passes and `just check test` passes.

  - [x] **T1.9 — Review fix-ups** — tier: standard; depends on: T1.8; files:
        `packages/core/src/collection/*`; fixes gate rows F1–F13 in
        `.tasks/port+collection-core/review-findings.md`; done when: `just check test` and
        `node scripts/size.mjs` pass.

### T2 — Collection model

- [x] **T2 — Collection model** (GENERAL-1, 2, 3, 4, 5; AGENTS.md: collection authoring) —
      branch: `port/collection`; worktree: `/home/tosic-killer/dev/uikit-worktrees/port+collection`;
      depends on: T1; estimate: about 780 code lines; done when: every step is ticked, every carried
      case passes, and `just check test` passes.
      Carries over every case of uikit-old `controller.svelte.test.ts`: a local collection with
      several criteria; the atomic page reset on criteria or sort changes; binding search and select to
      native controls (now `bind:` in a host); stale remote responses ignored and full query snapshots
      forwarded (plus `signal.aborted`); reloading the last valid page instead of relabelling an
      out-of-range response (requests `[3, 2]`); settled empty results and the load cause; defensive
      snapshots of criterion and sort inputs; external intents reconciled without fetching; stale
      external revisions ignored and validation against the incoming page size; manual order
      `[2, 3, 1]`; the loader and page validation errors.
  - [x] **T2.1 — Contract: model types and sources** — tier: standard (generics); files:
        `packages/svelte/src/lib/collection/types.ts`, `sources.ts`, and a stub
        `collection.svelte.ts`; adds, exactly:
    - `type CollectionStatus = 'idle' | 'loading' | 'ready' | 'refreshing' | 'error'`
    - `type CollectionCause = 'initialize' | 'criteria' | 'sort' | 'page' | 'page-size' | 'refresh'`
    - `type CollectionLoader<Item, Query> = (query: Query, signal: AbortSignal, cause: CollectionCause) => Promise<CollectionPage<Item>>`
    - `type CollectionIntent<Query> = { query: Query; previous: Query | undefined; cause: CollectionCause; revision: number }`
    - `type LocalSource<Item> = { kind: 'local'; items: () => readonly Item[] }`
    - `type ExternalSource<Item, Query> = { kind: 'external'; initial: CollectionPage<Item> & { query: Query; revision?: number }; onquery: (intent: CollectionIntent<Query>) => void | Promise<void> }`
    - `type CollectionSource<Item, Query> = LocalSource<Item> | CollectionLoader<Item, Query> | ExternalSource<Item, Query>`
    - `type CollectionOptions<Item, Criteria extends CriterionDefinitions<Item>, Sorts extends SortDefinitions<Item>> = { key: (item: Item, index: number) => CollectionKey; source: CollectionSource<Item, CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>>; criteria?: Criteria; sort?: Sorts; pageSize?: number; initial?: Partial<CollectionSnapshot<CriteriaValues<Criteria>, keyof Sorts & string>> }`,
      with `pageSize` defaulting to `Infinity`
    - `interface Collection<Item, Criteria, Sorts>` with `readonly` `query`, `result`, `status`,
      `error: unknown`, `settled: boolean`, `cause: CollectionCause | undefined`,
      `active: ActiveCriterion[]`, `definitions: { criteria: Criteria; sort: Sorts }`,
      `canReorder: boolean`, and `refresh(): void`, `reset(ids?: (keyof Criteria & string)[]): void`,
      `snapshot()`, `restore(snapshot)`, `reconcile(page)`,
      `reorder(intent: ReorderIntent<CollectionKey>, apply: (intent: ReorderIntent<CollectionKey>) => void | Promise<void>): Promise<void>`,
      `destroy(): void`
    - `localSource<Item>(items: () => readonly Item[]): LocalSource<Item>` and
      `externalSource<Item, Query>(options: Omit<ExternalSource<Item, Query>, 'kind'>): ExternalSource<Item, Query>`,
      both implemented (they only tag their argument)
    - `createCollection<Item, Criteria extends CriterionDefinitions<Item> = {}, Sorts extends SortDefinitions<Item> = {}>(options: CollectionOptions<Item, Criteria, Sorts>): Collection<Item, Criteria, Sorts>`
      as a stub

    done when: `pnpm --filter @tosic/uikit-svelte check` passes.

  - [x] **T2.2 — Query state with the derived page reset** — tier: standard (rune semantics);
        depends on: T2.1; files: `packages/svelte/src/lib/collection/query.svelte.ts`,
        `query.svelte.test.ts`; adds `class CollectionQueryState<Values, SortId>` holding `criteria`
        and `sort` as deep `$state`, `pageSize` as `$state`, and `page` as an accessor whose stored
        value remembers the `JSON.stringify` of `$state.snapshot(criteria)` and `sort` it was set
        under, reading 1 once that key changes; setting `pageSize` resets the page; invalid pages and
        page sizes throw through `assertPage` and `assertPageSize`; `snapshot()` returns a plain copy.
        Tests: page 3, then a criterion change → page reads 1 in the same tick; a sort change → 1; a
        page-size change → 1; setting the page again after a change sticks; `snapshot()` is not
        affected by later mutation. Done when the test file passes.
  - [x] **T2.3 — Order overlay** — tier: standard; depends on: T2.1; files:
        `packages/svelte/src/lib/collection/order.svelte.ts`, `order.svelte.test.ts`; copy:
        `createOrderController` in `packages/svelte/src/lib/attachments/sortable/order.svelte.ts` for
        the intent shape; adds `class OrderOverlay` with `apply<Item>(entries: CollectionEntry<Item>[]): CollectionEntry<Item>[]`,
        `clear(): void` and `reorder(intent, commit): Promise<void>`, which moves at once, awaits
        `commit`, restores the previous overlay when `commit` throws or rejects, and rethrows. Tests:
        keys `[1, 2, 3]`, moving 1 after 3 → `[2, 3, 1]`; a rejected commit → back to `[1, 2, 3]` and
        the rejection propagates; `clear()` → source order; keys missing from the overlay keep source
        order after the ordered ones. Done when the test file passes.
  - [x] **T2.4 — The model and its loader** — tier: senior (the async runner, abort and stale
        handling, the out-of-range reload, and external reconciliation interact); depends on: T2.2,
        T2.3; files: `packages/svelte/src/lib/collection/collection.svelte.ts`, `loader.svelte.ts`,
        `collection.svelte.test.ts`, `client.svelte.test.ts`, `external.svelte.test.ts`,
        `collection.ssr.test.ts`, `CollectionBindHost.svelte`, `CollectionSsrHost.svelte`; follows the
        Approach sections "Sources", "Async runner" and "Order overlay"; `canReorder` is false while
        `query.sort` is non-empty or the status is `loading` or `refreshing`; a response that is not an
        array, has a non-integer or negative total, or more items than the page size sets status
        `error` with a `CollectionError` `invalid-response`. Done when: the carried cases pass; the
        rollback, the overlay clearing on a query change, `refresh()` statuses, `snapshot()` /
        `restore()` / `initial`, `reset(ids)` and `destroy()` aborting are tested; the server renders a
        local first page and an `idle` client source.
  - [x] **T2.5 — Items-mode helper** — tier: junior; depends on: T2.4; files:
        `packages/svelte/src/lib/collection/from-items.svelte.ts`, `from-items.svelte.test.ts`; adds
        `createItemsCollection<Item>(options: { items: () => readonly Item[]; key: (item: Item, index: number) => CollectionKey; sort?: SortDefinitions<Item> }): Collection<Item, {}, SortDefinitions<Item>>`,
        which calls `createCollection` with `localSource(options.items)` and `pageSize: Infinity`.
        Tests: changing the items getter's array updates `result.entries`; setting
        `query.sort = [{ id: 'name', direction: 'descending' }]` reorders them. Done when the test file
        passes.
  - [x] **T2.6 — Wiring, budgets and docs** — tier: junior; depends on: T2.5; files:
        `packages/svelte/src/lib/collection/index.ts`, `packages/svelte/src/lib/index.ts`,
        `packages/svelte/package.json`, `size-budget.json`, `packages/svelte/docs/`; copy: how
        `floating/` is wired; adds: `index.ts` exporting the model, sources and types, and re-exporting
        core `./collection`'s builders, codec, errors and types (not `from-items`, which stays
        internal); the root index export; `./collection` in both export maps; budgets as in T1.8; then
        `just docs`. Done when: `node scripts/size.mjs` and `just check test` pass.

  - [x] **T2.7 — Document classes in the API docs** — tier: standard; depends on: T2.6; files:
        `apps/svelte-storybook/scripts/docs/*`; the generator gives an exported class (`CollectionError`)
        a reference page with its constructor, properties and TSDoc; done when: `just docs` and
        `just check test` pass.

### T3 — Pagination

- [x] **T3 — Pagination** (GENERAL-1, 6, 7; AGENTS.md: headless, structural CSS) — branch:
      `port/pagination`; worktree: `/home/tosic-killer/dev/uikit-worktrees/port+pagination`; depends
      on: T2; estimate: about 530 code lines; done when: every step is ticked and `just check test`
      and the Storybook build pass.
      Carries over uikit-old `PaginationControl`: previous and next disabled at the ends; "Page X of Y"
      as the status; the page-size control resetting to page 1.
  - [x] **T3.1 — Contract and types** — tier: junior; files:
        `contract/components/pagination.json`, `packages/svelte/src/lib/components/pagination/types.ts`;
        copy: `contract/components/steps.json` and `components/steps/types.ts`; adds the contract with
        root `data-ui-pagination`, parts `list`, `previous`, `next`, `page`, `gap`, `status`,
        `page-size` (each `data-ui-pagination-<part>`) and state `data-current: "boolean"`,
        `data-disabled: "boolean"`; and the types:
    - `type PaginationLabels = { nav: string; previous: string; next: string; page: (page: number) => string; status: (state: { page: number; pages: number; from: number; to: number; total: number }) => string; pageSize: string }`
    - `type PaginationPageChange = { page: number; previousPage: number }`
    - `type PaginationProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & ({ collection: Collection<any, any, any>; page?: never; pages?: never } | { collection?: never; page?: number; pages: number }) & { siblings?: number; boundaries?: number; status?: boolean; pageSizes?: readonly number[]; href?: (page: number) => string; disabled?: boolean; labels?: Partial<PaginationLabels>; onpagechange?: (change: PaginationPageChange) => void }`

    done when: `pnpm --filter @tosic/uikit-svelte check` passes.

  - [x] **T3.2 — Component and structural CSS** — tier: standard; depends on: T3.1; files:
        `components/pagination/Pagination.svelte`, `pagination.css`, `Pagination.svelte.test.ts`,
        `Pagination.ssr.test.ts`, `PaginationTestHost.svelte`; follows the Approach section
        "Pagination"; reuses core `pageItems` and the kit Select. Done when: `nav` naming,
        `aria-current`, gaps, the contract, both modes with `bind:page`, `href` links with
        `aria-disabled` ends, `disabled` and SSR are tested, and the row wraps with no theme.
  - [x] **T3.3 — Stories and themes** — tier: standard (the look is a judgment); depends on:
        T3.2; files: `apps/svelte-storybook/stories/components/Pagination.stories.svelte`,
        `apps/svelte-storybook/themes/minimal/pagination.css` and `index.css`,
        `apps/svelte-storybook/themes/upwell/pagination.css`, `index.css`, `hover.test.ts`,
        `hover-fixture.svelte`; copy: `Steps.stories.svelte` and `themes/*/steps.css`; stories:
        model mode, standalone, links, with status and page sizes, disabled. Done when: the Storybook
        tests and build pass, including the hover test for page buttons.
  - [x] **T3.4 — Wiring, budget and docs** — tier: junior; depends on: T3.3; files:
        `components/pagination/index.ts`, `packages/svelte/src/lib/index.ts`,
        `packages/svelte/package.json`, `size-budget.json`, `packages/svelte/docs/`; copy: how
        `steps` is wired; budget as in T1.8; then `just docs`. Done when: `node scripts/size.mjs` and
        `just check test` pass.

### T4 — Table

- [x] **T4 — Table** (GENERAL-1, 3, 6; AGENTS.md: headless, collection authoring) — branch:
      `port/table`; worktree: `/home/tosic-killer/dev/uikit-worktrees/port+table`; depends on: T3
      (its story uses Pagination); estimate: about 940 code lines; done when: every step is ticked and
      `just check test` and the Storybook build pass.
      Carries over from uikit-old `DataTable.svelte.test.ts`, `DataTable.ssr.test.ts` and
      `DataTable.types.svelte.test.ts`: typed data in native table structure; forwarded props,
      density and column alignment; the full-width empty row; `aria-sort` on only the sorted header;
      activation skipping interactive content, `data-no-row-open` and a prevented default; the explicit
      activation button; column and row validation; SSR structure; the typed `cell` context.
  - [x] **T4.1 — Contract and types** — tier: standard (the prop union); files:
        `contract/components/table.json`, `components/table/types.ts`; adds the contract with root
        `data-ui-table`, parts `header`, `sort`, `sort-indicator`, `row`, `cell`, `activate`, `empty`,
        state `data-status` (the five statuses), `data-density` (`compact`, `comfortable`),
        `data-align` (`start`, `center`, `end`), `data-sort` (`ascending`, `descending`),
        `data-key: "string"`, `data-activatable: "boolean"`; and the types `TableColumn<Item, Id>`,
        `TableCellContext`, `TableRowContext`, `TableLabels` and `TableProps` as listed in the
        Approach section "Table". Done when: the package check passes.
  - [x] **T4.2 — Column helpers** — tier: junior; depends on: T4.1; files:
        `components/table/columns.ts`, `columns.test.ts`; adds:
    - `validateColumns(columns: readonly TableColumn<any, string>[]): void`: throws
      `CollectionError` `invalid-column` for an empty id and `duplicate-column` for a repeated one
    - `columnSortId(column: TableColumn<any, string>): string | undefined`: `column.id` for
      `sort: true`, the string for `sort: '<id>'`, else `undefined`
    - `isActivationTarget(event: MouseEvent, row: HTMLElement): boolean`: false when the default
      was prevented, or when the target, up to `row`, is inside `a`, `button`, `input`, `select`,
      `textarea`, `[contenteditable]`, or `[data-no-row-open]`

    tests: `[{ id: '' }]` → `invalid-column`; `[{ id: 'a' }, { id: 'a' }]` →
    `duplicate-column`; `columnSortId` for `true`, `'balance'` and absent; `isActivationTarget` on
    a cell text node → true, on a link, a button inside the row, a `data-no-row-open` wrapper and a
    prevented event → false. Done when the test file passes.

  - [x] **T4.3 — Components and structural CSS** — tier: standard; depends on: T4.2; files:
        `components/table/Table.svelte`, `TableHead.svelte`, `TableRow.svelte`, `table.css`,
        `Table.svelte.test.ts`, `Table.ssr.test.ts`, `Table.types.svelte.test.ts`,
        `TableTestHost.svelte`; follows the Approach section "Table"; reuses `createItemsCollection`,
        `DataDrivenAuthoring`, `AccessibleName` and `SnippetOrLabel`. Done when: the carried cases
        pass; items mode sorting, model mode driving `query.sort` and paging with `aria-rowcount` and
        `aria-rowindex`, and `aria-busy` while loading are tested; a missing name is a type error.
  - [x] **T4.4 — Stories and themes** — tier: standard; depends on: T4.3; files:
        `Table.stories.svelte`, `themes/minimal/table.css`, `themes/upwell/table.css`, both
        `index.css`, `hover.test.ts`, `hover-fixture.svelte`; stories: items mode, model with
        Pagination, async loading, empty, row activation, custom cells. Done when: the Storybook tests
        and build pass, including the hover test for sort buttons.
  - [x] **T4.5 — Wiring, budget and docs** — tier: junior; depends on: T4.4; as T3.4 for `table`.

### T5 — DataView with reorder

- [x] **T5 — DataView with reorder** (GENERAL-2, 4; AGENTS.md: headless, structural CSS) —
      branch: `port/data-view`; worktree: `/home/tosic-killer/dev/uikit-worktrees/port+data-view`;
      depends on: T3; estimate: about 910 code lines; done when: every step is ticked and
      `just check test` and the Storybook build pass.
      Carries over from DataCollection: switching layouts (through the toggle and
      `onlayoutchange`); no toggle with one layout; the layout passed to the empty snippet;
      `aria-posinset` and `aria-setsize` across pages. From DataList: typed keyed items with metadata;
      identity kept while the order changes; the empty state inside list semantics; the native
      skeleton template. From Grid: a CSS grid without ARIA grid semantics, with no theme.
  - [x] **T5.1 — Contract and types** — tier: standard; files: `contract/components/data-view.json`,
        `components/data-view/types.ts`; adds the contract with root `data-ui-data-view`, parts
        `toggle`, `list`, `item`, `empty`, `handle`, state `data-layout` (`list`, `grid`),
        `data-status`, `data-key: "string"`, `data-reorderable: "boolean"`; and `DataViewLayout`,
        `DataViewItemContext`, `DataViewLayoutChange`, `DataViewReorderEvent`, `DataViewLabels` and
        `DataViewProps` as listed in the Approach section "DataView". Done when the package check
        passes.
  - [x] **T5.2 — View and structural CSS** — tier: standard; depends on: T5.1; files:
        `components/data-view/DataView.svelte`, `DataViewItem.svelte`, `data-view.css`,
        `DataView.svelte.test.ts`, `DataView.ssr.test.ts`, `DataViewTestHost.svelte`; reuses
        ToggleGroup and `createItemsCollection`. Done when the carried cases pass, SSR and the contract
        are tested, and both layouts lay out with no theme.
  - [x] **T5.3 — Reorder** — tier: standard; depends on: T5.2; files:
        `components/data-view/data-view-reorder.svelte.ts`, `DataView.reorder.svelte.test.ts`, and the
        reorder wiring in `DataView.svelte` and `DataViewItem.svelte`; copy:
        `components/tabs/tabs-reorder.svelte.ts`; uses the model's `reorder` and `canReorder`. Done
        when: a keyboard reorder through the handle, a pointer drag in grid (`layout: 'wrapped'`), a
        rejected `onreorder` rolling back and calling `onreordererror`, and reorder disabled while
        sorted or loading are tested, with a promise gate for timing.
  - [x] **T5.4 — Stories and themes** — tier: standard; depends on: T5.3; files:
        `DataView.stories.svelte`, `themes/minimal/data-view.css`, `themes/upwell/data-view.css`, both
        `index.css`, `hover.test.ts`, `hover-fixture.svelte`; stories: list, grid, toggle, async with
        placeholder, empty, reorder in both layouts. Done when the Storybook tests and build pass.
  - [x] **T5.5 — Wiring, budget and docs** — tier: junior; depends on: T5.4; as T3.4 for
        `data-view`.

### T6 — Selection

- [x] **T6 — Selection** (GENERAL-1, 5; AGENTS.md: headless) — branch:
      `port/collection-selection`; worktree:
      `/home/tosic-killer/dev/uikit-worktrees/port+collection-selection`; depends on: T4, T5;
      estimate: about 650 code lines; done when: every step is ticked and `just check test` and the
      Storybook build pass.
      Carries over the selection half of uikit-old's "integrates controlled sorting, selection, …": a
      tri-state select-all keeping keys from other pages; a disabled row named with its reason; the
      controls staying authoritative when the app rejects a proposal, and until it accepts a deferred
      one.
  - [x] **T6.1 — Core set operations** — tier: junior; files:
        `packages/core/src/collection/selection.ts`, `selection.test.ts`, and its line in
        `packages/core/src/collection/index.ts`; copy: uikit-old `DataTable/selection.ts`; adds:
    - `toggleKey(selected: ReadonlySet<CollectionKey>, key: CollectionKey, on: boolean): Set<CollectionKey>`
    - `setKeys(selected: ReadonlySet<CollectionKey>, keys: readonly CollectionKey[], on: boolean): Set<CollectionKey>`
    - `rangeKeys(ordered: readonly CollectionKey[], anchor: CollectionKey, target: CollectionKey): CollectionKey[]`:
      the keys between the two, inclusive, in `ordered` order; `[target]` when the anchor is not
      in `ordered`
    - `selectionState(selected: ReadonlySet<CollectionKey>, eligible: readonly CollectionKey[]): 'none' | 'some' | 'all'`:
      `'none'` when `eligible` is empty

    tests: each returns a new set and leaves the input alone; `rangeKeys(['a','b','c','d'], 'c', 'a')`
    → `['a', 'b', 'c']`; a missing anchor → `['d']` for target `'d'`; `selectionState` with
    `{a}` over `[a, b]` → `'some'`, over `[a]` → `'all'`, over `[]` → `'none'`. Done when the test
    file passes.

  - [x] **T6.2 — Model selection and the checkbox handler** — tier: standard (controlled mode and
        the deferred-proposal resync); depends on: T6.1; files:
        `packages/svelte/src/lib/collection/selection.svelte.ts`, `selection-input.ts`,
        `collection.svelte.ts` (the `selection` option and member), `types.ts`, and their tests;
        follows the Approach section "Selection". Done when: uncontrolled and controlled modes,
        `onchange` reasons, the anchor, ranges skipping ineligible keys, `togglePage`, and keys kept
        when their items vanish are tested.
  - [x] **T6.3 — Table selection** — tier: standard; depends on: T6.2; files: `Table.svelte`,
        `TableHead.svelte`, `TableRow.svelte`, `components/table/types.ts`,
        `contract/components/table.json` (parts `select-all`, `select`; state `data-selected`,
        `data-unavailable`), `Table.selection.svelte.test.ts`. Done when the carried cases, Shift+click
        and Shift+Space ranges, items-mode `bind:selected`, and the empty row's `colspan` are tested.
  - [x] **T6.4 — DataView selection** — tier: standard; depends on: T6.2; files:
        `DataView.svelte`, `DataViewItem.svelte`, `components/data-view/types.ts`,
        `contract/components/data-view.json` (parts `select-all`, `select`; state `data-selected`,
        `data-unavailable`), `DataView.selection.svelte.test.ts`. Done when the carried cases pass in
        DataView, selection is off by default, and ranges and `bind:selected` are tested.
  - [x] **T6.5 — Stories and themes** — tier: standard; depends on: T6.3, T6.4; files: the Table
        and DataView stories, both themes' `table.css` and `data-view.css`, `hover.test.ts`. Done when
        the Storybook tests and build pass.
  - [x] **T6.6 — Budgets and docs** — tier: junior; depends on: T6.5; files: `size-budget.json`,
        `packages/svelte/docs/`; budgets as in T1.8 for the new core exports and raised Table and
        DataView budgets, with the reason in the PR; then `just docs`. Done when:
        `node scripts/size.mjs` and `just check test` pass.

### T7 — FilterBar

- [x] **T7 — FilterBar** (GENERAL-4; AGENTS.md: headless, ship cost) — branch:
      `port/filter-bar`; worktree: `/home/tosic-killer/dev/uikit-worktrees/port+filter-bar`; depends
      on: T3; estimate: about 980 code lines; done when: every step is ticked and `just check test`
      and the Storybook build pass.
      Carries over: FilterBar's "labelled … without toolbar semantics" (now a named `search`, no
      `role="toolbar"`); FilterChip's trigger name with criterion and value and a distinct clear
      button, focus returning to the trigger after a choice and Escape, focus moving to the trigger
      before clearing, and SSR's stable trigger; CriterionControl's option-backed custom criteria
      keeping scalar values, typed custom rendering, and custom criteria in active state and reset;
      CollectionSearch's debounce; CollectionSort's one key with "Default" clearing it.
  - [x] **T7.1 — Contract and types** — tier: standard; files:
        `contract/components/filter-bar.json`, `components/filter-bar/types.ts`; adds the contract with
        root `data-ui-filter-bar`, parts `search`, `toggle`, `criterion`, `trigger`, `panel`, `option`,
        `clear`, `sort`, `reset`, `summary`, state `data-kind` (the five kinds),
        `data-active: "boolean"`; and `FilterBarLabels`, `FilterBarCriterionContext` and
        `FilterBarProps` as listed in the Approach section "FilterBar". Done when the package check
        passes.
  - [x] **T7.2 — Search field** — tier: standard; depends on: T7.1; files:
        `components/filter-bar/FilterBarSearch.svelte`, `FilterBar.search.svelte.test.ts`; a kit
        `Input type="search"` with local text written to the query after `debounce` (timer cleared on
        destroy) and resynced when the query changes from outside. Done when the debounce (with fake
        timers), the outside resync and the cleanup are tested.
  - [x] **T7.3 — Criterion chip and panel** — tier: standard; depends on: T7.1; files:
        `FilterBarCriterion.svelte`, `FilterBarPanel.svelte`, `FilterBar.criterion.svelte.test.ts`;
        reuses Popover, CheckboxGroup and Input. Done when the FilterChip and CriterionControl cases,
        multiple select, and a half-open range are tested.
  - [x] **T7.4 — The bar** — tier: standard; depends on: T7.2, T7.3; files: `FilterBar.svelte`,
        `filter-bar.css`, `FilterBar.svelte.test.ts`, `FilterBar.ssr.test.ts`,
        `FilterBarTestHost.svelte`; composes the search, inline boolean Checkboxes, chips, the sort
        Select, reset and the polite summary. Done when the bar cases, boolean `true` or `null`, the
        polite count, the contract, and the wrapping row with no theme are tested.
  - [x] **T7.5 — Stories and themes** — tier: standard; depends on: T7.4; files:
        `FilterBar.stories.svelte` (results shown as a plain list, so it needs neither Table nor
        DataView), both themes' `filter-bar.css` and `index.css`, `hover.test.ts`,
        `hover-fixture.svelte`. Done when the Storybook tests and build pass, including the hover test
        for triggers and reset.
  - [x] **T7.6 — Wiring, budget and docs** — tier: junior; depends on: T7.5; as T3.4 for
        `filter-bar`, with the budget reason (it composes Popover, CheckboxGroup, Select, Checkbox and
        Input) in the PR.

### T8 — Virtualisation

- [x] **T8 — Virtualisation** (GENERAL-4, 11; AGENTS.md: ship cost, structural CSS) — branch:
      `port/virtual`; worktree: `/home/tosic-killer/dev/uikit-worktrees/port+virtual`; depends on:
      T5; estimate: about 860 code lines; done when: every step is ticked, only `./virtual` imports the
      peer (the root entry's size check shows it), and `just check test` and the Storybook build pass.
      Carries over uikit-old `virtual.test.ts` (ranges from `initialRect` and offset without browser
      globals; count and key updates; one active binding, released on destroy; the default and
      validated threshold), `virtual.svelte.test.ts` (measurement release), the DataList, DataGrid
      and DataCollection virtual cases listed in the Acceptance criteria "Virtualisation".
  - [x] **T8.1 — Peer setup** — tier: junior; files: `pnpm-workspace.yaml`,
        `packages/svelte/package.json`, `apps/svelte-storybook/package.json`, `pnpm-lock.yaml`; adds
        `@tanstack/svelte-virtual` at the latest 3.x to the catalog, as a devDependency of both
        packages (`catalog:`), and to `peerDependencies` (`^3`) with
        `peerDependenciesMeta: { "@tanstack/svelte-virtual": { "optional": true } }` in the svelte
        package; then `pnpm install`. Done when `pnpm install --frozen-lockfile` and
        `node scripts/size.mjs` pass.
  - [x] **T8.2 — Window maths** — tier: standard; files: `packages/svelte/src/lib/virtual/window.ts`,
        `window.test.ts`; copy: uikit-old `src/lib/virtual.ts` `createWindow` and
        `focusPinnedRange`; pure functions for the visible range with a pinned index and the
        `before`, `between` and `after` spacer sizes. Done when the empty, shrinking and pinned cases
        are tested.
  - [x] **T8.3 — Virtualizer binding** — tier: senior (TanStack lifecycle, SSR ranges, one live
        binding); depends on: T8.1, T8.2; files: `packages/svelte/src/lib/virtual/virtualizer.ts`,
        `virtualizer.test.ts`, `components/data-view/virtual-types.ts` (the peer-free
        `DataViewVirtualizer` interface); `createVirtualizer` throws `CollectionError`
        `invalid-threshold` and `virtualizer-bound`. Done when the carried `virtual.test.ts` cases
        pass.
  - [x] **T8.4 — DataView virtual rendering** — tier: senior (focus pinning, grid regrouping
        without remounts); depends on: T8.3; files: `components/data-view/data-view-virtual.svelte.ts`,
        `grid-rows.ts`, `DataView.svelte`, `data-view.css`, `contract/components/data-view.json`
        (part `spacer`, state `data-virtual`, `data-position`), `DataView.virtual.svelte.test.ts`,
        `DataView.virtual-grid.svelte.test.ts`. Done when the DataList, DataGrid and DataCollection
        cases pass and one virtualizer serves a layout switch.
  - [x] **T8.5 — Stories** — tier: standard; depends on: T8.4; files: the virtual stories in
        `DataView.stories.svelte` and both themes' `data-view.css`. Done when the Storybook tests and
        build pass.
  - [x] **T8.6 — Wiring, budget and docs** — tier: junior; depends on: T8.5; files:
        `packages/svelte/src/lib/virtual/index.ts`, `packages/svelte/package.json` (`./virtual` in both
        export maps, not in the root index), `size-budget.json`, `packages/svelte/docs/`. Done when
        `node scripts/size.mjs` and `just check test` pass.

- [ ] **Review** — `workflow:review` passes on each PR before it is opened; findings are fixed
      or filed through `workflow:review-gate`.

## Deviations

- **T1.1:** `queryLocal`'s input names its sort definitions `sorts`, as the T1.6 step line has it;
  the Approach section's `sort` for that argument is superseded.
- **T1.3:** decisions the step left open, made by the implementer and kept: a criterion missing
  from `values` reads as its default; an inactive range encodes to nothing; range `decode` needs
  exactly one `..`; select `decode` returns options in option order.
- **T1.7:** the codec writes `size=all` for a `pageSize` of `Infinity` and reads it back, so "show
  all" survives the URL (found in the lead's review). `fromSearchParams` leaves out every key the
  URL gives nothing valid for, so the result merges over the defaults.
- **T1.9:** added after the T1 review gate: one standard step fixes all 13 rows together, because F10 and F12
  touch every test file and would collide across the per-file steps.
- **PR #88 review (CodeRabbit), for later tasks:** the state task makes the snapshot's "show all"
  page size JSON-safe (`'all'`, not `Infinity`, which serialises to `null`); the page accessor
  resets on a key change A → B → A, with a test; a reorder rollback checks the overlay generation
  so it never restores an overlay that a query change already cleared, with a test.
- **PR #88 CodeRabbit (round 2):** the implemented contract, which supersedes any looser wording
  above. (a) `CollectionError` codes include `ambiguous-option`, thrown by `selectCriterion` when
  two option values have the same string form (such as `1` and `'1'`, which a URL cannot tell
  apart) and also when an option value is `null`, because `null` already means no selection.
  (b) `customCriterion` activity is structural equality with the default value over own members,
  so `{ a: 1, b: 2 }` equals `{ b: 2, a: 1 }`, an absent member counts as `undefined`, `undefined`
  members are ignored and inherited members such as `toString` are never read. (c) `compareValues`
  puts missing values (nullish, `NaN`, invalid `Date`) apart, orders two numbers, two dates or two
  booleans by value, and ranks values of mixed types instead of comparing them as text: numbers
  first, then dates, then booleans, then everything else compared as text with `localeCompare`.
  (d) A page size is a positive safe integer or `Infinity`, like a page; `assertPageSize` throws
  `invalid-page-size` otherwise, and the URL codec round-trips every accepted size, writing
  `Infinity` as `size=all`.
- **T2.3:** `OrderOverlay.apply()` remembers the order it last returned and `reorder` moves the
  active key within it, so T2.4 calls `apply` before `reorder`. A failed move is rolled back only
  while the overlay still holds the order that move set; T2.4 clears the overlay on a query change,
  page apply or reconcile.
- **T2.2:** `page` resets lazily when read under a new key; the T2.4 runner reads it on every query
  change, which closes A → B → A with no read in between (T2.4 adds that test). JSON-safe "show
  all" (PR #88 review) lands in T2.4: `snapshot()` writes `pageSize: 'all'` for `Infinity` and
  `restore()` accepts `'all'`; the core `CollectionSnapshot` stays numeric, so the model's
  snapshot type widens `pageSize` to `number | 'all'` in `types.ts`.
- **T2.4:** core gains the code `unsupported-source` (`reconcile` on a local or loader source).
  `types.ts` adds `ExternalPage` (what `reconcile` takes) and `CollectionModelSnapshot` (pageSize
  `number | 'all'`), and `initial.criteria` is `Partial`. Shared test fixtures live in
  `packages/svelte/src/lib/test/collection-fixtures.svelte.ts`. The runner uses a pre-effect plus a
  teardown effect; invalid data from a loader, `reconcile` or the initial page becomes status
  `error`, not a throw.
- **T2.7:** added after T2.6: the docs generator had no case for an exported class, so re-exporting
  `CollectionError` from the Svelte package stopped `just docs`. Teaching it classes keeps the
  rule that every export is documented.
- **T2 review:** core gains a second code, `reorder-unavailable`: `reorder()` rejects with it while
  `canReorder` is false, before touching the overlay. `restore` checks sort ids (`unknown-sort`). An
  invalid external initial page or query sets status `error`; the runner marks that query as
  requested so it is not loaded again. `reconcile` after `destroy()` still updates state (an explicit
  owner call); a test pins it.
- **T2 PR split:** T2 came to about 1170 code lines, over the PR size limit, so T2.7 (class support
  in the docs generator) ships as its own PR in the stack, between T1 and the rest of T2.
- **T2 second review:** (a) Writing to a collection from an app's own `$effect` (`query.page`,
  `query.pageSize`, `reset`, `restore`, `refresh`, `reconcile`, `reorder`) no longer subscribes that
  effect to what the call reads, so it neither loops nor runs again on later query changes.
  (b) `reconcile` with a query past the last page turns to the last page and asks the owner for it,
  like a loader does; the status is `loading` until the answer arrives. (c) A local source's manual
  order also ends when the keys of its items or their order change, once no `apply` is pending.
  (d) `canReorder` is also false while the result is not settled or an earlier move is pending, so
  moves never overlap. `reorder` rejects with the existing code `invalid-key` when the item is not on
  the shown page. (e) In `initial`, `restore` and an external page's query, an `undefined` criterion
  takes its default and an id that is not defined is dropped; `createCollection` throws
  `unknown-sort` for an unknown initial sort. (f) The `createCollection` size budget, new in this
  stack, goes from 3610 to 3820 bytes for these fixes. (g) `restore` and `reconcile`
  write the criteria into the existing `query.criteria` object, so an effect that sets one criterion
  keeps a restored value; `reconcile` also follows a row replaced in place in `items`. (h) Assigning
  `query.criteria` copies the object, so the model never writes into an object of the app.
- **T3 (settled before T3.2):** defaults are `siblings` 1, `boundaries` 1, no status, not disabled.
  The current page follows `query.page`, clamped to the result's pages, so a click shows at once
  while a loader runs; the status text reads only the shown result. Standalone mode has no item
  count, so its status gets 0 for `from`, `to` and `total`. `pageSizes` only has an effect with a
  `collection`; the Select adds the current size when it is not in the list, and `PaginationLabels`
  gains `allItems` (default `All`) as the text for `Infinity`. `onpagechange` fires only for a
  change Pagination made itself, never for a link. When Next or Previous disables itself under the
  keyboard, focus moves to the current page's button.
- **Plan format (2026-12-14):** brought to the workflow plugin's current format and approved again.
  It gained `## Stacks`, the `**Branch:**` line names the bottom open branch, and T1.9 moved under T1
  and is ticked (its fixes are in #88). The goal, acceptance criteria, approach and the steps of
  T3–T8 are unchanged.
- **T3.2:** `data-ui-pagination-page-size` sits on a `<span>` around the Select, because the
  contract check reads a `<select>` as the Select component. A disabled link (`href` mode) is an
  `<a>` with no `href` and `role="link"`, so its name and `aria-disabled` are allowed. The status is
  a `role="status"` element.
- **T3.3:** the stories add "Wide range". The component's index file and its wiring in the package
  came with this step instead of T3.4, because the stories import the published subpath.
- **T3.4 (docs generator fix-up):** the first story that used `createCollection` moved the whole
  `/collection` reference onto the Pagination page, and each later collection component would repeat
  it. The generator now keeps `/collection` on its own reference page and component pages link to it.
  It also renders a titled `@example`, and `PaginationProps` names its two alternatives
  (`PaginationCollectionProps`, `PaginationStandaloneProps`), as `CardProps` does.
- **T3 review:** choosing the page size already in use does nothing, so a form reset no longer reports
  a move; `previousPage` after a size change is the page the query had, not the clamped one shown;
  focus moves to the current page only when the app has not moved it in `onpagechange`. The
  structural CSS lost its two `pointer-events` rules, which the behaviour does not need. The docs
  generator's story wiring became `documentStory`, so it can be tested.
- **T4 base:** `port/table` starts from `master`, not from `port/pagination`, because the branches
  below it were squash-merged and `master` also holds their follow-up fixes (#93).
- **T4.1:** a missing or doubled name is a type error through the `TableName` union (`caption`, or
  exactly one of `aria-label` and `aria-labelledby`). `TableRowContext` is `key`, `index` (zero-based
  on the page), `rowIndex` (one-based across pages) and `activatable`; `TableCellContext` adds `value`.
- **T4.2:** `contenteditable="false"` does not block row activation, `data-no-row-open` on the row
  itself does, and one on an ancestor of the row does not. `label` and `summary` join the interactive
  elements in T4.3, because a click on either already does something else.
- **T4.3:** `aria-rowcount` and `aria-rowindex` count the header as row 1, so a body row's is
  `rowIndex + 1`. The empty row shows only with the status `ready` or `refreshing`, not while the
  first page loads or after an error. In items mode, removing the column sorted by leaves the items
  in their own order, and the sort applies again when the column returns; the internal model reads
  its sorts through a small `Proxy`, since it keeps the definitions it was created with. The
  activation button has no handler of its own: its click reaches the row's, so a row's `onclick` can
  prevent both ways of activating. The table's own attributes win over `rowAttributes` and
  `cellAttributes`, and a `colspan` on a data cell is dropped.
- **T4.4:** as for Pagination, the index file and the package wiring came with this step instead of
  T4.5, because the stories import the published subpath. The stories add "Compact". The themes lay
  the focused activation button over its cell, so nothing shifts when it appears, and mark a table
  in the `error` status with a rule under its body.
- **T4 review:** one function, `opensRow`, decides from the click's path whether it opens the row, so
  an element that removed itself still counts and only the nearest activatable row of nested tables
  reacts. Dialogs, popovers and elements with an interactive role count as interactive too. A row
  whose `rowAttributes` set `data-no-row-open` is not activatable at all: no `data-activatable`, no
  activation button, and `activatable: false` in the later contexts; `false` does not lock it. In
  items mode a column always sorts by its own `value`, whatever its `sort` names. When several
  columns name one sort of a collection, only the first is marked.
- **T4 (review comments on #94):** the contract part names `sortIndicator`, `pageSize` (Pagination)
  and `rejectedItem` (FileUploader) are camelCase, as the contract schema asks, and a test checks
  every contract against the schema's patterns. `TableStatus` is gone: it was only another name for
  `CollectionStatus`.
- **T5 base:** `port/data-view` starts from `fix/sortable-faults`, which starts from `port/table`,
  so all three can be reviewed as one stack. The middle branch is not in the plan: DataView's first
  review found faults in the shared sortable, draggable and skeleton attachments that Tabs has too
  (scrolling during a drag, right-to-left order, touch scrolling, leftover listeners and
  attributes), so they are fixed in their own pull request (#96).
- **T5.1:** `DataViewItemContext` has no `selected` and `disabled` until T6.4. The `placeholder`
  attribute is left out of the root's attributes, because the snippet has that name.
- **T5.2:** the toggle part is a `<div>` around the ToggleGroup, because the contract check reads the
  group's own element as ToggleGroup. The empty item shows only with the status `ready` or
  `refreshing`, as in Table. `onlayoutchange` fires only for the toggle, not when the app sets
  `layout`.
- **T5.3:** while reordering is off, the handle stays focusable with `aria-disabled`, and a drag in
  progress is cancelled without a move. Focus returns to the moved item's handle, but only when
  nothing else took it. With `pointer: 'item'` a drag starts with a mouse or pen only, as in Tabs.
  An error that `onreordererror` does not handle goes to `reportError`, so none disappears. The
  sortable steps along one axis: ArrowUp and ArrowDown in the list, ArrowLeft and ArrowRight in the
  grid, following the reading direction.
- **T5 (review):** the contract names the `placeholder` part, and Skeleton's contract the `template`
  hook it uses. `DataViewStatus` is gone, as `TableStatus` is.
- **T5.4:** as for Table, the index file and the package wiring came with this step. The handle's
  icon has a size of `1em` in the markup, because it collapsed to nothing without a theme.
- **T6.1:** `rangeKeys` throws `invalid-key` when the target is not in `ordered`; the plan named only a
  missing anchor. The functions are written from the plan's signatures, not copied, because
  uikit-old's have other shapes.
- **T6.2:** `selectable` returns `true`, or `false` or a reason; `value` and `onchange` use a
  `ReadonlySet`. Selecting needs a selectable item on the shown page, and anything else does nothing
  instead of throwing. Select-all and ranges skip rows that cannot be selected both ways, so they
  never drop a locked row the user could not select again. `onchange` is not called when nothing
  would change. The checkboxes use function bindings (`bind:checked={() => selection.has(key), ignoreWrite}`),
  because a one-way `checked` kept Checkbox's own last click when the app accepted a proposal later.
- **T6.2 (Shift+Space):** the keydown only remembers Shift, and the checkbox toggles itself once on
  release. Cancelling the keydown, as planned, would toggle again while the key is held, and may not
  stop the click on release in every browser.
- **T6.2 (size):** every collection carries the selection model, about 450 B, also without the
  `selection` option, because the option is a plain object. `createCollection`'s budget is raised for
  it in T6.6.
- **T6.3:** `selection` on a collection created without the option throws the new `CollectionError`
  `selection-unavailable`. A click anywhere in a checkbox cell leaves the row closed, so a near miss
  does not open it. Select-all is disabled when no row of the page can be selected. `selected` is
  shown on the row as `data-selected`, and a row that cannot be selected as `data-unavailable`. The
  contract parts are `selectAll` and `select`, since part names are camelCase.
- **T6.3 (items mode):** `createItemsCollection` takes the `selection` option, so Table and DataView
  share it. The table's props omit the DOM's own `onselectionchange`, whose name clashed.
- **T6.3 (size):** Table grows by about 1.9 KB, because it now contains Checkbox and the handlers
  also when `selection` is off.
- **T6.4:** select-all sits between the layout toggle and the list, outside the list, so it is not an
  item and works in both layouts. The labels are `selectItem` and `unavailableItem`. A press anywhere
  in an item's select part starts no drag, but still reaches the app's own handlers.
- **T6.4 (shared code):** Table and DataView share the new `collection/selection-use.ts`: the missing
  option's error, the checkbox names and the eligibility checks. After the review they also share the
  internal `collection/RowCheckbox.svelte` and `collection/PageCheckbox.svelte`. These checkboxes
  belong to no form, because a form reset would untick them without changing the selection. DataView grows by about 1.9 KB, for
  the same reason as Table.
- **T6.5:** the stories have no play tests, like the other Table and DataView stories; the component
  tests cover the behaviour. The themes show select-all in the layout toggle's row, and place an
  item's checkbox after the reorder handle in a list.
- **T6 (two pull requests):** T6 came to 1291 code lines, about twice the estimate and over the size
  limit, so it is split where its steps already divide. T6.1 and T6.2, with their budgets, are on the
  extra branch `port/selection-model`; T6.3 to T6.6 stay on `port/collection-selection`, which is
  based on it.
- **T7.1:** `FilterBarProps` takes the collection's id type from `collection`, so `criteria` only
  accepts ids the collection has.
- **T7.2:** leaving the field writes pending text at once, so a click on Reset within the debounce
  comes after it and wins. Switching to another window does not count as leaving. The Enter that
  confirms an input composition is left alone.
- **T7.3:** the range's two inputs are in their own `FilterBarRange.svelte`. A pending range is also
  written when the panel closes. The labels gained `range(min, max)`, and `value` takes
  `{ id, value }` as a third argument so an app can name a custom value; an object value without
  options has an empty text, since showing its JSON would be noise.
- **T7.2 and T7.3 (forms):** no control of the bar belongs to a surrounding form, like the selection
  checkboxes, because a form reset would change them without changing the query.
- **T7.3 (Input):** the kit Input lost the minus sign typed into a bound number input, which made
  negative ranges impossible. It is fixed on its own branch, below, and raises Input's budget from
  590 to 630 bytes.
- **T7.4 to T7.6:** the stories import the published subpath, so T7.4 adds the `index.ts` and the
  subpath wiring, and T7.6 keeps the budget and the docs.
- **T7.4:** the `search`, `toggle` and `sort` parts are elements around the kit controls, because a
  control carries its own component's contract. Search and boolean criteria also have the `criterion`
  element, so `data-kind` and `data-active` mean the same for all five kinds. Reset clears the
  criteria and keeps the sort, and moves focus to the search field, or to the bar without one, since
  the button disappears. An id in `criteria` that the collection does not have throws the new
  `CollectionError` `unknown-criterion`.
- **T7.5:** the hover test does not fail without the new hover rules, because upwell's base button rule
  already changes every button; it still guards against a rule that cancels the hover. The stories
  have no play tests, like the other collection stories.
- **T7 (two pull requests):** the Input fix repairs a fault that is on master, so it is its own extra
  branch, `fix/number-input`, between `port/collection-selection` and `port/filter-bar`.
- **T7 (one pull request):** the FilterBar is about 1200 code lines, over the size limit. It stays one
  pull request, because half of it would add parts that nothing uses yet.
- **T7 (review fixes):** (a) A criterion of kind `custom` without options needs the `criterion`
  snippet. Without it, the bar leaves the criterion out by default, and throws the new
  `CollectionError` `missing-criterion-snippet` when `criteria` names it. (b) Any puts a criterion
  back to its default instead of writing `null`, because a custom criterion's default can be
  something else. (c) The results text is empty until the first items have loaded. (d) The chip also
  names a chosen value that is no longer among the options.
- **T7 (collection model):** `restore` and `reconcile` assign only the criteria whose value differs,
  so an answer from the server no longer drops a range bound that is still being typed. `/collection`
  therefore exports `sameValue`, with its own budget. The other side of it: an app that restores a
  range equal to the current one no longer cancels a bound that is still being typed.

**T8 (virtualisation)**

- `@tanstack/svelte-virtual` is at 3.13.60 and not 3.14.0, which was only hours old and refused by
  pnpm's release-age rule. The peer range is `^3`.
- `bind(layout, rows)` takes `{ keys, pinnedIndex }` instead of a count and a key function. Rows are
  measured by the binding itself, because TanStack only lets go of elements that left the document.
- uikit-old's `initialGap` and `debug` options are gone. The gap is the list's computed `row-gap`.
- The columns are read with a plain `ResizeObserver` instead of core `observeResize`, which cost
  about 300 B more.
- A grid rendered on the server with `initialRect` counts every item as a row of its own, because the
  number of columns is not known there.
- A mounted view that passes the threshold renders only the items it already shows until it is bound.
- `packages/svelte/vitest.config.ts` pre-bundles the optional peer and has a `renderOnServer` command,
  so a browser test can hydrate real server markup.
- The `./virtual` entry (`index.ts` and both export maps) is made in T8.5 instead of T8.6, since the
  stories import it.
