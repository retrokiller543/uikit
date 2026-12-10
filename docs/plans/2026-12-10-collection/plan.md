# Collection: Table, DataView, FilterBar, Pagination and virtualisation

**Branch:** port/collection-core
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

There are eight PRs, in one stack. The user's ceiling is about 1000 code lines per PR, so five PRs
would put two of them well past 1150. Code lines here count:

- source files;
- contract JSON;
- structural CSS;
- both theme files;
- stories.

Tests, test hosts, generated docs, markdown and the lockfile are excluded.

1. `port/collection-core`: this plan, and the pure collection functions in core (`./collection`).
2. `port/collection`: the runes model in svelte (`./collection`).
3. `port/pagination`: Pagination.
4. `port/table`: Table.
5. `port/data-view`: DataView, with manual reorder.
6. `port/collection-selection`: selection in the model, Table and DataView.
7. `port/filter-bar`: FilterBar.
8. `port/virtual`: the `/virtual` subpath and DataView's virtual rendering.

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
  header and control in this row sets at most one key (decision 1).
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

### URL (decision 2)

- Two pure core functions, `toSearchParams(query, options)` and `fromSearchParams(params, options)`,
  convert between the query and `URLSearchParams`.
- Defaults are omitted and malformed values are ignored.
- There is no router helper.

### Selection (decisions 3 and 4)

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

- Every behaviour uikit-old's tests covered here has a test, apart from the manual Table compound
  parts and mixing explicit with automatic virtualisers. Both are dropped; see the calls below.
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
  - `CollectionEntry<Item> { item, key, index }`, where `index` is the absolute position;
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
  - `assertPage` and `assertPageSize`, which throw `RangeError` with stable messages.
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
- **GENERAL-3:** validation throws `CollectionError` with a `code` union (`'invalid-key'`,
  `'duplicate-key'`, `'invalid-page'`, `'invalid-column'`, `'invalid-page-size'`), so callers can
  match on it.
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
- **GENERAL-10:** `queryFromParams` parses with `URLSearchParams` and per-kind decoders. It never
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
  - uikit-old's manual Table compound is not ported.
- **Storybook:** one inline stories file each for Table, DataView, Pagination and FilterBar.
  Virtualisation stories live in `DataView.stories.svelte`. Every story is themed in both
  `themes/minimal/` (the default) and `themes/upwell/`.
- **Generated docs:** run `just docs` in every PR, and describe every member of the model and of
  `/virtual`.

**User rules:**

- **PR size:** about 500–1000 code lines per PR, with tests, docs, md, test hosts and lockfiles
  excluded. The count goes in each PR body.
- **GitHub stacks:** the eight PRs are one stack.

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

- **Select-all scope** (user): should the header checkbox select only the eligible rows of the
  current page, keeping selections on other pages (uikit-old's behaviour, and the plan's
  default)? Or should it offer "select all N matching" across pages? That would store an
  exclusion set, because async and external sources cannot list every key.
- **Selections of rows that disappear** (user): when a selected row is filtered out or removed
  from the source, should its key stay selected (uikit-old, and the plan's default, so selections
  survive filtering and paging)? Or should it be pruned, which only a local source can know?
- **Pagination scope** (user): previous, next and "Page X of Y" only, as uikit-old had? Or add
  numbered pages with gaps and optional `href` links (the plan's default)? Links let a router own
  the page in the URL, which pairs with the URL functions. Together they add about 120 code
  lines.
- ~~**GENERAL-11, the `@tanstack/svelte-virtual` optional peer**~~: Answered: agreed in #64.

## Calls the user can overrule

These are settled in the plan; say if any should change.

1. **Placement.** Pure functions go in core `./collection`. The runes model goes in svelte
   `./collection`, under `lib/collection/` rather than `components/`. `/virtual` is svelte-only,
   with its window maths, and stays out of the root index.
2. **Eight PRs instead of about five.** Five would put Table, DataView and FilterBar, each carrying
   selection, well past 1150 lines. Selection gets its own PR after Table and DataView.
3. **Sources.**
   - `localSource(getter)`, a bare loader function, and `externalSource({ initial, onquery })` with
     `reconcile`.
   - Async sources start loading when the model is created in the browser (an effect), not when a
     view mounts, so they must be created in a component or under `$effect.root`.
   - Local sources need neither.
4. **Page reset is derived.** The stored page is tied to the criteria-and-sort key, so no effect
   resets it and the server renders the right page. `result.page` is the clamped page; `query.page`
   is the requested one.

5. **Reorder is DataView only.** uikit-old's DataTable had none.
   - The overlay lives in the model.
   - Reorder is disabled while the view is sorted or loading.
   - A reorderable view declines virtualisation instead of throwing.
6. **DataView markup.**
   - It uses `role="list"` and `role="listitem"` divs for both layouts.
   - It has one `item` snippet, which gets `layout`, instead of `listItem` and `gridItem`.
   - The grid's structural track minimum falls back to `--ui-data-view-min-item-width` (16rem).
7. **FilterBar is a named `<search>` element, not a toolbar.**
   - A toolbar's arrow-key roving fights text inputs, and uikit-old's test already asserted there was
     no toolbar.
   - Single-select criteria are option buttons that close the panel; multiple select uses
     CheckboxGroup; boolean is an inline Checkbox.
   - Tag is not used for chips, because a chip needs a popover trigger.
8. **Table naming and composition.** Table requires a caption or an ARIA name. uikit-old's manual
   compound (`Table.Caption`, `Table.Row` and the rest) is dropped until an issue shows a need. A
   hand-written `<table data-ui-table>` styles the same way.
9. **Sort header name.** A sort header's button is named by its header text, and the state comes
   from `aria-sort`. uikit-old put "not sorted" in the name.

10. **One virtualizer.** One virtualizer per DataView, with `threshold` plus `initialRect`, replaces
    uikit-old's automatic policy and its per-view explicit virtualizers.
    - The check against mixing the two is gone.
    - Grid rows exist only as index maths, so items never remount on regrouping.

## Tasks

Each task is one PR and one branch, in the worktree `.claude/worktrees/<branch without port/>`.

- T1 → T2 → T3 must run in order.
- T4, T5 and T7 can then run in parallel from T3's branch.
- T6 needs T4 and T5, and T8 needs T5.

The lead restacks the branches in the order below and reconciles the shared list files: package
exports, `index.ts`, `size-budget.json`, the theme `index.css` files and the hover test.

- [ ] **T1 — Core collection functions** (GENERAL-1, 3, 6, 10; ship cost) (`port/collection-core`), with this plan.
  - **Tier:** standard.
  - **Depends on:** nothing.
  - **Estimate:** about 670 code lines.
  - **Files:**
    - `packages/core/src/collection/{types,errors,entries,criteria,sort,page,local,url,index}.ts` and
      their tests;
    - `packages/core/src/index.ts`;
    - `packages/core/package.json`;
    - `size-budget.json`;
    - `docs/plans/2026-12-10-collection/plan.md`.
  - **Reuses:** the `./date` and `./files` subpath pattern.
  - **Carries over** from `controller.svelte.test.ts` and `DataTable.svelte.test.ts`:
    - "reads deeply nested optional paths without throwing", now through accessors;
    - "combines search and arbitrary-value criteria before sorting and pagination";
    - the `active` criteria values;
    - stable sort with nulls last;
    - clamping an out-of-range page;
    - the row-identity validation messages (blank, duplicate, non-finite, non-scalar).
  - **Done when:**
    - every validation failure throws `CollectionError` (`errors.ts`), whose `code` is the
      `CollectionErrorCode` union, and the tests match on `code`, never on the message (GENERAL-3);
    - every criterion kind's `match` and `active` is tested, including multiple and array-valued
      select, open-ended ranges and custom `encode` / `decode`;
    - multi-key `sortEntries` and stable ties are tested;
    - `pageItems` gaps at the start, middle and end are tested;
    - the URL round trip for every kind, defaults omitted, a prefix, and malformed input ignored
      are tested;
    - `queryLocal` never mutates its input;
    - `just check test` passes.
- [ ] **T2 — Collection model** (GENERAL-1, 2, 3, 4, 5; collection authoring) (`port/collection`).
  - **Tier:** senior. The async runner, the derived page reset and reconciliation are the risky part
    of the row.
  - **Depends on:** T1.
  - **Estimate:** about 780 code lines.
  - **Files:**
    - `packages/svelte/src/lib/collection/{collection.svelte,query.svelte,loader.svelte,sources,order.svelte,from-items.svelte,types,index}.ts`;
    - tests: `collection.svelte.test.ts`, `client.svelte.test.ts`, `external.svelte.test.ts`,
      `order.svelte.test.ts`, `collection.ssr.test.ts`;
    - hosts: `CollectionBindHost.svelte`, `CollectionSsrHost.svelte`;
    - `packages/svelte/package.json`;
    - `packages/svelte/src/lib/index.ts`;
    - `size-budget.json`;
    - `packages/svelte/docs/`.
  - **Reuses:** T1's functions; `createOrderController`'s intent shape (`ReorderIntent`).
  - **Carries over** every `controller.svelte.test.ts` case:
    - "builds a local collection with multiple criteria";
    - "resets pagination atomically when criteria or sort changes";
    - "binds search and select criteria to native controls", now through `bind:` in a host;
    - "ignores stale remote responses and forwards complete query snapshots", plus `signal.aborted`;
    - "reloads the last valid remote page instead of relabelling an out-of-range response" (requests
      `[3, 2]`);
    - "tracks settled empty results and the active load cause";
    - "defensively snapshots criterion and sort inputs";
    - "external mode emits query intent and reconciles without fetching";
    - "external mode ignores stale revisioned results and validates against the incoming page size";
    - "integrates optional manual order" (`[2, 3, 1]`);
    - the loader and page validation errors.
  - **Done when:**
    - the cases above pass;
    - the order rollback on rejection, the overlay clearing on a query change, and `canReorder` while
      sorted or loading are tested;
    - `refresh()` statuses, `snapshot()` / `restore()` / `initial`, `reset(ids)` and `destroy()`
      aborting are tested;
    - a page-size change resetting the page is tested;
    - the server renders a local first page and an `idle` client.
- [ ] **T3 — Pagination** (GENERAL-1, 6, 7; headless, structural CSS) (`port/pagination`).
  - **Tier:** standard.
  - **Depends on:** T2.
  - **Estimate:** about 530 code lines.
  - **Files:**
    - `packages/svelte/src/lib/components/pagination/` (`Pagination.svelte`, `types.ts`,
      `pagination.css`, `index.ts`, tests, hosts);
    - `contract/components/pagination.json`;
    - `Pagination.stories.svelte`;
    - minimal and upwell `pagination.css`;
    - the hover test entries;
    - the exports, `index.ts`, the budget and the docs.
  - **Reuses:** core `pageItems`; the kit Select.
  - **Carries over** `PaginationControl`:
    - previous and next are disabled at the ends;
    - "Page X of Y" is now the status label;
    - the page-size control resets to page 1.
  - **Done when:**
    - `nav` naming, `aria-current`, gaps and the contract are tested;
    - the model and standalone `bind:page` modes, `href` links with `aria-disabled` ends, `disabled`
      and SSR are tested;
    - the row lays out with no theme.
- [ ] **T4 — Table** (GENERAL-1, 6; headless, collection authoring) (`port/table`).
  - **Tier:** standard.
  - **Depends on:** T3, for its story.
  - **Estimate:** about 940 code lines.
  - **Files:**
    - `packages/svelte/src/lib/components/table/` (`Table.svelte`, `TableHead.svelte`,
      `TableRow.svelte`, `columns.ts`, `types.ts`, `table.css`, `index.ts`, tests, hosts);
    - `contract/components/table.json`;
    - `Table.stories.svelte`;
    - minimal and upwell `table.css`;
    - the hover test entries for sort buttons;
    - the exports, the budget and the docs.
  - **Reuses:** the model, `from-items`, Pagination in stories, `DataDrivenAuthoring`,
    `AccessibleName` and `SnippetOrLabel`.
  - **Carries over** from `DataTable.svelte.test.ts`, `DataTable.ssr.test.ts` and
    `DataTable.types.svelte.test.ts`:
    - "renders typed data through native semantic table structure";
    - "forwards table props, attachments, density and column alignment";
    - "renders a collection-owned full-width empty row";
    - the sorting, native attributes and row activation parts of "integrates controlled sorting,
      selection, native attributes, and row activation": `aria-sort` on only the sorted header,
      activation skipping interactive content, `data-no-row-open` and a prevented default, and the
      explicit activation button;
    - the column and row validation messages;
    - SSR legal structure;
    - the typed `cell` context.
  - **Done when:**
    - the cases above pass;
    - items mode sorting in memory is tested;
    - the model mode driving `query.sort` and paging with `aria-rowcount` / `aria-rowindex` is
      tested;
    - `aria-busy` while loading is tested;
    - the required name is a type error when missing;
    - the contract is checked.
- [ ] **T5 — DataView with reorder** (GENERAL-2, 4; headless, structural CSS) (`port/data-view`).
  - **Tier:** standard.
  - **Depends on:** T3.
  - **Estimate:** about 910 code lines.
  - **Files:**
    - `packages/svelte/src/lib/components/data-view/` (`DataView.svelte`, `DataViewItem.svelte`,
      `data-view-reorder.svelte.ts`, `types.ts`, `data-view.css`, `index.ts`, tests, hosts);
    - `contract/components/data-view.json`;
    - `DataView.stories.svelte`;
    - minimal and upwell `data-view.css`;
    - the exports, the budget and the docs.
  - **Reuses:** ToggleGroup; `createSortable` and `createOrderController` in the shape of
    `tabs-reorder.svelte.ts`; the model's order overlay; `from-items`.
  - **Carries over:**
    - from DataCollection:
      - "switches between list and grid", now through the toggle and `onlayoutchange`;
      - "renders no toggle when only one view";
      - "passes the active view to the empty snippet";
      - "projects managed page entries", as `aria-posinset` / `aria-setsize` across pages;
    - from DataList:
      - "renders typed keyed items with metadata and forwards attachments";
      - "preserves keyed item identity while data order changes";
      - "renders an empty state within list semantics";
      - "emits a native skeleton template";
    - from Grid: "renders a CSS grid without ARIA grid semantics", now with no theme.
  - **Done when:**
    - the cases above pass;
    - a keyboard reorder through the handle and a pointer drag in grid (wrapped) are tested;
    - a rejected `onreorder` rolling back and calling `onreordererror` is tested;
    - reorder being disabled while sorted or loading is tested;
    - SSR and the contract are tested.
- [ ] **T6 — Selection** (GENERAL-1, 5; headless) (`port/collection-selection`).
  - **Tier:** standard.
  - **Depends on:** T4 and T5.
  - **Estimate:** about 650 code lines.
  - **Files:**
    - `packages/core/src/collection/selection.ts` and its test;
    - `packages/svelte/src/lib/collection/{selection.svelte,selection-input}.ts` and tests;
    - the Table and DataView components, types, contracts, both theme files each, and stories;
    - the budget and the docs.
  - **Reuses:** the kit Checkbox (bindable `indeterminate`); uikit-old `DataTable/selection.ts` as
    the core set operations.
  - **Carries over** the selection half of "integrates controlled sorting, selection, …":
    - a tri-state select-all keeping `outside-page` keys;
    - a disabled row whose name includes its reason;
    - "keeps selection controls authoritative when the application rejects a proposal";
    - "… until the application accepts a deferred proposal".
  - **Done when:**
    - the cases above pass in both Table and DataView;
    - Shift+click and Shift+Space ranges from the model's anchor, skipping ineligible rows, are
      tested;
    - DataView selection is off by default;
    - items-mode `bind:selected` is tested;
    - the empty row's `colspan` includes the selection column.
- [ ] **T7 — FilterBar** (GENERAL-4; headless, ship cost) (`port/filter-bar`).
  - **Tier:** standard.
  - **Depends on:** T3.
  - **Estimate:** about 980 code lines.
  - **Files:**
    - `packages/svelte/src/lib/components/filter-bar/` (`FilterBar.svelte`,
      `FilterBarCriterion.svelte`, `FilterBarPanel.svelte`, `FilterBarSearch.svelte`, `types.ts`,
      `filter-bar.css`, `index.ts`, tests, hosts);
    - `contract/components/filter-bar.json`;
    - `FilterBar.stories.svelte`, whose results are a plain list, so it does not depend on T4 or T5;
    - minimal and upwell `filter-bar.css`;
    - the hover test entries for the trigger and reset;
    - the exports, the budget (with a reason) and the docs.
  - **Reuses:** Popover, CheckboxGroup, Checkbox, Select, Input, `announcementAttributes`, and
    Tag's `×` convention.
  - **Carries over:**
    - FilterBar: "labelled … without toolbar semantics", now a named `search` with no
      `role="toolbar"`;
    - FilterChip:
      - "keeps criterion and value in its trigger name and exposes a distinct clear button";
      - "returns focus to the criterion trigger after selection and Escape";
      - "moves focus to the trigger before clearing and leaves options in normal tab order";
      - SSR "renders the stable criterion trigger";
    - CriterionControl:
      - "renders option-backed custom criteria and preserves scalar values";
      - "provides typed custom rendering without transferring controller ownership";
      - "includes custom criteria in active state and reset scope";
    - CollectionSearch: the debounce;
    - CollectionSort: one sort key, and "Default" clears it.
  - **Done when:**
    - the cases above pass;
    - a multiple select through CheckboxGroup is tested;
    - partial range `min` and `max` are tested;
    - boolean checked or `null` is tested;
    - the polite result count is tested;
    - the wrapping row lays out with no theme;
    - the contract is checked.
- [ ] **T8 — Virtualisation** (GENERAL-4, 11; ship cost, structural CSS) (`port/virtual`).
  - **Tier:** senior. It covers the TanStack binding, focus pinning, SSR ranges and the grid row
    maths.
  - **Depends on:** T5.
  - **Estimate:** about 860 code lines.
  - **Files:**
    - `packages/svelte/src/lib/virtual/{virtualizer,window,index}.ts` and tests;
    - `packages/svelte/src/lib/components/data-view/{virtual-types.ts,data-view-virtual.svelte.ts,grid-rows.ts}`;
    - DataView, its CSS, contract and story;
    - `packages/svelte/package.json`, `apps/svelte-storybook/package.json`, `pnpm-workspace.yaml`
      and `pnpm-lock.yaml`;
    - the budget and the docs.
  - **Reuses:** uikit-old `virtual.ts` (`focusPinnedRange`, `createWindow`); core `observeResize`.
  - **Carries over:**
    - `virtual.test.ts`:
      - initial-rect and offset ranges without browser globals;
      - count and key updates;
      - one active binding, released on destroy;
      - the default and validated threshold;
    - `virtual.svelte.test.ts`: measurement attachment release;
    - DataList virtual tests:
      - local measurement indexes;
      - empty and placeholder states from the actual items;
      - consumer attachments cleaned up as items leave the range;
      - a focused item kept mounted;
      - posinset preserved for slices;
      - removing, restoring and replacing the virtualizer;
      - a gap refresh on layout change;
      - pinning by key after a prepend;
      - the last of 400 items reachable;
    - DataGrid virtual tests:
      - stable row grouping;
      - complete row-major rows;
      - regrouping on narrowing and resize;
      - focus and input value kept through regrouping;
      - regrouping when empty items load;
      - a focused row kept mounted while scrolling;
    - DataCollection:
      - activation only above the threshold, and inactive at it;
      - a custom threshold;
      - returning to normal below it;
      - focus kept through the transition;
      - counting loaded items, not the total;
      - declining with reorder;
      - SSR rendering everything without `initialRect` and a bounded range with it.
  - **Done when:**
    - the cases above pass;
    - only `./virtual` imports the peer, which a test or size check of the root entry shows;
    - one virtualizer serves a layout switch;
    - `just check test` and the Storybook build pass with the peer installed as a devDependency.
- [ ] **Review** — `workflow:review` passes on each PR before it is opened; findings are fixed or filed through `workflow:review-gate`.

## Deviations
