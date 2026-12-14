# Table

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/badge`, `@tosic/uikit-svelte/button`, `@tosic/uikit-svelte/pagination`, `@tosic/uikit-svelte/table`, `@tosic/uikit-svelte`.

The exports of [`@tosic/uikit-svelte/collection`](../reference/collection.md) are documented on their own reference page.

## API

### Badge

Concise, passive status or metadata as a native `<span>`. It adds no ARIA role: keep the meaning
in its text rather than in colour alone, and add native attributes only where the surrounding
context needs them. Use a button for actions.

The `variant` is exposed as `data-variant`; the theme gives each its look. Other attributes,
events, attachments and `class` go to the span.

**Example**

```svelte
<Badge>Draft</Badge>
<Badge variant="success">Reconciled</Badge>
<Badge variant="danger">Overdue</Badge>
```

**Props:** `BadgeProps`

### Button

An action rendered as a native `<button>`, or as an `<a>` when given `href`. `type` defaults to
`"button"` so it never submits a form by accident. Pass visible text as `label` (a string or a
snippet) and decorative artwork as `icon`; children between the tags are not supported. Without a
`label` the button is icon-only and the types require `aria-label` or `aria-labelledby`.

`loading` sets `aria-busy` and `aria-disabled`, ignores activation (the click never reaches
`onclick` or submits a form) and renders the spinner part in place of the icon at `iconPlacement`
(an icon-only button always shows it); the label stays. The button stays focusable, so a keyboard
user does not lose their place. Button does not announce loading: the app announces progress
through its own live region. The spinner part is empty: a theme draws it. `disabled` stays the
native attribute. A link has no `disabled`, `type` or
`loading`, and the types forbid them.

The component ships no CSS. A theme styles `[data-ui-button]` and its `data-variant`, `data-size`,
`data-shape`, `data-icon-only`, `data-full-width` and `data-loading` state.

**Example**

```svelte
<script lang="ts">
	import { Button } from '@tosic/uikit-svelte/button';

	let saving = $state(false);
</script>

{#snippet plus()}
	<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>
{/snippet}

<Button label="Save changes" loading={saving} onclick={() => (saving = true)} />
<Button icon={plus} aria-label="Add transaction" shape="circle" />
<Button label="View transactions" href="/transactions" />
```

**Props:** `ButtonProps`

### Pagination

A page navigator: a `<nav>` holding a list with previous and next controls, numbered pages and
gaps where pages are skipped. The current page carries `aria-current="page"`, and every page is
named by `labels.page`. Previous and next are disabled at the ends. `siblings` and `boundaries`
choose how many pages show beside the current one and at each end. `status` adds a polite
status such as "Page 2 of 5", and `pageSizes` (with a `collection`) adds a select that changes
the page size and returns to page 1. `labels` replaces any of the English texts, and `class`
and every other attribute go to the `<nav>`.

With a `collection`, the page follows `collection.query.page`, so a click shows at once while a
loader still runs; the status describes the shown result. Going to a page assigns
`collection.query.page`. Without one, pass `pages` and bind `page`; the status then has no item
count. `onpagechange` runs only when Pagination itself moved the page.

With `href`, each control is a link to the URL it returns and the app does the navigating, which
suits an external source driven by a router. The ends, and every control when `disabled`, render an
`<a>` with no `href` and `aria-disabled="true"`. Elsewhere controls are `<button type="button">`
and use the native `disabled` attribute. A disabled control also carries `data-disabled`. Pressing
a button that disables itself moves focus to the current page, unless `onpagechange` moved focus
elsewhere.

The component ships only structural CSS. A theme styles `[data-ui-pagination]`, its `list`,
`previous`, `next`, `page` (with `data-current`), `gap`, `status` and `page-size` parts.

**Example: Buttons driven by a collection**

```svelte
<Pagination {collection} pageSizes={[10, 25, Infinity]} status aria-label="Accounts pages" />
```

**Example: Links driven by the router**

```svelte
<Pagination page={data.page} pages={data.pages} href={(page) => `?page=${page}`} />
```

**Props:** `PaginationProps`

### Table

A native `<table>` whose columns are data. Give it a `collection`, or plain `items` with a `key`
(the table then sorts them in memory by the columns that have `sort`), a list of `columns` and a
name: a `caption`, or `aria-label` or `aria-labelledby`. `class` and every other attribute go to
the `<table>`.

A sortable header holds a button that sets `query.sort` of the collection and toggles between
ascending and descending; only the header of the active sort has `aria-sort`. The table is
`aria-busy` while the collection loads or refreshes, and when the page shows fewer rows than
the total it sets `aria-rowcount` and `aria-rowindex`, counting the header as row 1.

With `onrowactivate`, a click on non-interactive content of a row activates it, and so does the
visually hidden button in the row's first cell, the keyboard path. Links, buttons, form controls,
labels, `<fieldset>`, `<summary>`, editable content, media players with `controls`, widgets and
widget groups with an interactive `role`, popovers, dialogs and
anything in `data-no-row-open` (unless `false`) do not, and a click in a nested table belongs to the nested row.
A row whose `rowAttributes` give `data-no-row-open` cannot be activated at all. `rowAttributes`
and `cellAttributes` add attributes to the native `<tr>` and cell (`<td>`, or `<th>` for a
`rowHeader` column), but never replace the table's own; an `onclick` there runs first and its
`preventDefault` stops the activation. The `cell` snippet renders a cell, `empty` the full-width
row shown when there are no rows, and `labels` replaces the texts.

With `selection`, a leading column holds a checkbox per row and, in the header, a select-all
checkbox that selects the rows of the shown page and is checked, indeterminate or unchecked as all,
some or none of them are selected; selected rows of other pages stay. Shift+click or Shift+Space
selects the range from the row toggled last. A row that `selectable` rejects has a disabled
checkbox named with the reason, and select-all and ranges leave it as it is. With a `collection`,
create it with the `selection` option, which owns the selected keys and `onchange`; with plain
`items`, use `bind:selected` (a `ReadonlySet` of keys), `selectable` and `onselectionchange`. A
checkbox never activates its row. The checkboxes belong to no form, so a surrounding form
neither submits nor resets them.

The component ships only structural CSS. A theme styles `[data-ui-table]`, its `header`, `sort`,
`sort-indicator`, `row`, `cell`, `activate`, `empty`, `select-all` and `select` parts (the last two
are the header and body cells holding the checkboxes), and the `data-status`, `data-density`,
`data-align`, `data-sort`, `data-activatable`, `data-selected` and `data-unavailable` states. The
checkboxes are the kit's Checkbox, which a theme styles by its own parts.

**Example: Items sorted in memory**

```svelte
<Table
	caption="Accounts"
	items={accounts}
	key={(account) => account.id}
	columns={[
		{ id: 'name', header: 'Name', value: (account) => account.name, sort: true },
		{
			id: 'balance',
			header: 'Balance',
			value: (account) => account.balance,
			align: 'end',
			sort: true
		}
	]}
/>
```

**Props:** `TableProps`

### TableColumn<Item, Id extends string = string>

A column of a `Table`. Columns are data: the table renders one header and one cell per row
for each.

| Member       | Type                           | Default   | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------ | ------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`         | `Id`                           |           | The unique, non-empty id of the column. Two columns with one id throw `duplicate-column`.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `header`     | `SnippetOrLabel`               |           | The header content: a text or a snippet.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `value`      | `(item: Item) => unknown`      |           | Reads the value this column shows for an item. It is the cell's content unless a `cell` snippet renders it. With plain `items` a sortable column also sorts by it, so return the number or `Date` itself and format it in `cell`.                                                                                                                                                                                                                                                                                                                   |
| `align?`     | `'start' \| 'center' \| 'end'` | `'start'` | The alignment of the header and its cells, as `data-align`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `sort?`      | `true \| string`               |           | Makes the header sortable. `true` sorts by the column's `id`; a string names the sort id of the collection to use instead, such as a column whose sort has another id. With a `collection`, the id must be one of the collection's sorts. The table does not check this: with an unknown one, a local collection throws `unknown-sort` when it renders after the press, and a loader or an external source receives the id as it is. With plain `items` there is no collection to name, so any value just makes the column sortable by its `value`. |
| `rowHeader?` | `boolean`                      | `false`   | Renders the column's cells as `<th scope="row">` in place of `<td>`, so each names its row.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### BadgeProps

Props of `Badge`. Other attributes, `class` included, go to the `<span>`.

| Member     | Type           | Default     | Description                                           |
| ---------- | -------------- | ----------- | ----------------------------------------------------- |
| `children` | `Snippet`      |             | Status or metadata content rendered inside the badge. |
| `variant?` | `BadgeVariant` | `'neutral'` | The status the badge conveys.                         |

Also takes every `HTMLAttributes<HTMLSpanElement>` member except `children`.

### BadgeVariant

The status a `Badge` conveys, exposed as its `data-variant`.

```ts
type BadgeVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
```

### ButtonProps

Props of `Button`: a button, or with `href` a link.

```ts
type ButtonProps = ActionButtonProps | LinkButtonProps;
```

### ActionButtonProps

Props of a `Button` that renders a native `<button>`. Other attributes go to the element.

| Member     | Type                           | Default    | Description                                                                                                                                                                                     |
| ---------- | ------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href?`    | `never`                        |            | Absent on a button: supplying `href` makes it a link.                                                                                                                                           |
| `type?`    | `HTMLButtonAttributes['type']` | `'button'` | Native button type. Defaults to `"button"` so the button never submits a form by accident.                                                                                                      |
| `loading?` | `boolean`                      | `false`    | Shows the spinner part in place of the icon, sets `aria-busy` and `aria-disabled`, and ignores activation while keeping focus on the button. The label stays. Button does not announce loading. |

Also takes every `HTMLButtonAttributes` member except `children`, `href`, `aria-busy`, `aria-label`, `aria-labelledby` and every member of `ButtonContentProps`.

Takes exactly one alternative of `ButtonName`.

### ButtonContentProps

Props shared by the button and link forms of `Button`.

| Member           | Type                  | Default     | Description                                                                  |
| ---------------- | --------------------- | ----------- | ---------------------------------------------------------------------------- |
| `icon?`          | `Snippet`             |             | Decorative icon rendered beside the label, hidden from assistive technology. |
| `iconPlacement?` | `ButtonIconPlacement` | `'start'`   | The side of the label the icon sits on.                                      |
| `variant?`       | `ButtonVariant`       | `'primary'` | Emphasis or intent, exposed as `data-variant`.                               |
| `size?`          | `ButtonSize`          | `'medium'`  | Scale, exposed as `data-size`.                                               |
| `shape?`         | `ButtonShape`         | `'default'` | Corner treatment, exposed as `data-shape`.                                   |
| `fullWidth?`     | `boolean`             | `false`     | Marks the button as filling its container, exposed as `data-full-width`.     |

### ButtonIconPlacement

The side of the label the icon, or the loading spinner, sits on.

```ts
type ButtonIconPlacement = 'start' | 'end';
```

### ButtonVariant

Emphasis or intent a theme can style, exposed as `data-variant`.

```ts
type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost';
```

### ButtonSize

Scale a theme can style, exposed as `data-size`.

```ts
type ButtonSize = 'small' | 'medium' | 'large';
```

### ButtonShape

Corner treatment a theme can style, exposed as `data-shape`.

```ts
type ButtonShape = 'default' | 'square' | 'circle';
```

### ButtonName

The accessible name: a visible `label`, or for an icon-only button `aria-label` or `aria-labelledby`.

Exactly one of these alternatives applies.

**Alternative 1**

| Member  | Type             | Default | Description                                                   |
| ------- | ---------------- | ------- | ------------------------------------------------------------- |
| `label` | `SnippetOrLabel` |         | Visible text or custom label content, which names the button. |

**Alternative 2**

| Member       | Type        | Default | Description                                                        |
| ------------ | ----------- | ------- | ------------------------------------------------------------------ |
| `label?`     | `undefined` |         | Absent: an icon-only button is named by an ARIA attribute instead. |
| `aria-label` | `string`    |         | Names an icon-only button, which has no `label`.                   |

**Alternative 3**

| Member            | Type        | Default | Description                                                             |
| ----------------- | ----------- | ------- | ----------------------------------------------------------------------- |
| `label?`          | `undefined` |         | Absent: an icon-only button is named by an ARIA attribute instead.      |
| `aria-labelledby` | `string`    |         | Id of the element that names an icon-only button, which has no `label`. |

### LinkButtonProps

Props of a `Button` that renders a native `<a>`. Links have no `disabled`, `type` or `loading`.

| Member      | Type     | Default | Description                                                              |
| ----------- | -------- | ------- | ------------------------------------------------------------------------ |
| `href`      | `string` |         | The destination. Supplying `href` renders an anchor instead of a button. |
| `disabled?` | `never`  |         | Not available: a link has no native disabled state.                      |
| `type?`     | `never`  |         | Not available: a link does not submit forms.                             |
| `loading?`  | `never`  |         | Not available: a link has no loading state.                              |

Also takes every `HTMLAnchorAttributes` member except `children`, `disabled`, `type`, `aria-label`, `aria-labelledby` and every member of `ButtonContentProps`.

Takes exactly one alternative of `ButtonName`.

### PaginationProps

Props of `Pagination`. Pass either a `collection` (its page and page size are then driven by
the model) or a standalone `page` with `pages`. `class` and every other attribute go to the
`<nav>`.

Also takes every member of `PaginationBaseProps`.

Takes exactly one of `PaginationCollectionProps` or `PaginationStandaloneProps`.

### PaginationBaseProps

Props every `Pagination` takes, with or without a collection.

| Member          | Type                                     | Default | Description                                                                                                                                                                                                                                                                                                                                                                          |
| --------------- | ---------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `siblings?`     | `number`                                 | `1`     | The number of page items shown on each side of the current page.                                                                                                                                                                                                                                                                                                                     |
| `boundaries?`   | `number`                                 | `1`     | The number of page items shown at each end of the page list.                                                                                                                                                                                                                                                                                                                         |
| `status?`       | `boolean`                                | `false` | Shows the status text, such as "Page 2 of 5".                                                                                                                                                                                                                                                                                                                                        |
| `pageSizes?`    | `readonly number[]`                      |         | Shows a page-size select with these sizes, each a positive safe integer or `Infinity`, which shows every item. Choosing any other size throws a `CollectionError` with code `invalid-page-size`. It takes effect only with a `collection`, and choosing a size returns to page 1. The select always shows the collection's real page size, adding it to the sizes when they lack it. |
| `href?`         | `(page: number) => string`               |         | Renders each page as a link to the URL this returns, in place of a button. The links do not change the page themselves, so navigation is left to the app, which drives an external source. The page-size select still changes the collection: choosing a size sets its page to 1 and calls `onpagechange` when the page was another one.                                             |
| `disabled?`     | `boolean`                                | `false` | Disables every control.                                                                                                                                                                                                                                                                                                                                                              |
| `labels?`       | `Partial<PaginationLabels>`              |         | The texts and accessible names of Pagination's parts. A partial set is merged over the English defaults.                                                                                                                                                                                                                                                                             |
| `onpagechange?` | `(change: PaginationPageChange) => void` |         | Called after the page changes, with the new and the previous page.                                                                                                                                                                                                                                                                                                                   |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`.

### PaginationLabels

The texts and accessible names of Pagination's parts. A partial set is merged over the English defaults.

| Member     | Type                                                                                           | Default                               | Description                                                                                                                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nav`      | `string`                                                                                       | `'Pagination'`                        | The accessible name of the `nav` element.                                                                                                                                                                                           |
| `previous` | `string`                                                                                       | `'Previous'`                          | The visible text and accessible name of the previous-page control.                                                                                                                                                                  |
| `next`     | `string`                                                                                       | `'Next'`                              | The visible text and accessible name of the next-page control.                                                                                                                                                                      |
| `page`     | `(page: number) => string`                                                                     | `'Page 2' for page 2`                 | The accessible name of a numbered page item, given its one-based page number.                                                                                                                                                       |
| `status`   | `(state: { page: number; pages: number; from: number; to: number; total: number; }) => string` | `'Page 2 of 5' for page 2 of 5 pages` | The status text, given the current one-based page, the number of pages, the first and last item shown on the page, and the total number of items. Standalone Pagination has no item count, so `from`, `to` and `total` are 0 there. |
| `pageSize` | `string`                                                                                       | `'Items per page'`                    | The accessible name of the page-size select.                                                                                                                                                                                        |
| `allItems` | `string`                                                                                       | `'All'`                               | The text of the page-size option that shows every item (a size of `Infinity`). Other sizes show their number.                                                                                                                       |

### PaginationPageChange

What `Pagination` reports when the page changes.

| Member         | Type     | Default | Description                                                                                                                                      |
| -------------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `page`         | `number` |         | The one-based page now shown.                                                                                                                    |
| `previousPage` | `number` |         | The one-based page before the change. After a page-size change it is the page the collection's query had, which can be past the last page shown. |

### PaginationCollectionProps

Pagination driven by a collection: its page and page size are read and written through the model.

| Member       | Type                        | Default | Description                                                                                                                                                                                                                 |
| ------------ | --------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection` | `Collection<any, any, any>` |         | The collection to page. Its page and page size are read and written through the model, so `page` and `pages` must not be passed. `pageSizes` takes effect only with a collection, because standalone mode has no page size. |
| `page?`      | `never`                     |         | Not available with a collection: the page follows `collection.query.page`.                                                                                                                                                  |
| `pages?`     | `never`                     |         | Not available with a collection: the page count comes from `collection.result`.                                                                                                                                             |

### PaginationStandaloneProps

Standalone Pagination: the app supplies the current page and the page count.

| Member        | Type     | Default | Description                                                                                                                                                                                                           |
| ------------- | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection?` | `never`  |         | Not available in standalone mode: pass `pages` and `page` instead.                                                                                                                                                    |
| `page?`       | `number` | `1`     | The current one-based page, bindable. A value outside 1 to `pages` shows the nearest page, a fraction is rounded down, and `NaN` or an infinite value shows page 1. The bound value changes only when the user moves. |
| `pages`       | `number` |         | The number of pages, a positive safe integer. Pagination throws a `CollectionError` with code `invalid-page` for any other number, such as 0, a fraction or one above `Number.MAX_SAFE_INTEGER`.                      |

### TableProps<Item, Id extends string = string>

Props of `Table`. It takes either a `collection` or `items` with a `key`, a `columns` list
and a name. `class` and every other attribute go to the `<table>`.

| Member       | Type                               | Default         | Description                                                                                                                                                                                                                                                                                                                                                                              |
| ------------ | ---------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns`    | `readonly TableColumn<Item, Id>[]` |                 | The columns, in order. Ids must be non-empty and unique.                                                                                                                                                                                                                                                                                                                                 |
| `density?`   | `'compact' \| 'comfortable'`       | `'comfortable'` | The spacing density, as `data-density`.                                                                                                                                                                                                                                                                                                                                                  |
| `selection?` | `boolean`                          | `false`         | Adds a leading column of checkboxes: one per row and a select-all in the header, which selects the rows of the shown page and shows none, some or all of them. With a `collection` it must have been created with the `selection` option, otherwise the table throws `CollectionError` `selection-unavailable`. With plain `items` use `selected`, `selectable` and `onselectionchange`. |
| `labels?`    | `Partial<TableLabels>`             |                 | The texts of the table's parts. A partial set is merged over the English defaults.                                                                                                                                                                                                                                                                                                       |

Also takes every `HTMLAttributes<HTMLTableElement>` member except `children`, `aria-label`, `aria-labelledby`, `onselectionchange`.

Takes exactly one alternative of `DataDrivenAuthoring<TableSourceProps<Item>, TableTemplates<Item, Id>>`.

Takes exactly one alternative of `TableName`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### TableSourceProps<Item>

The ways `Table` gets its rows: a collection, or plain items with their key.

Exactly one of these alternatives applies.

**Alternative 1**

| Member               | Type                         | Default | Description                                                                               |
| -------------------- | ---------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| `collection`         | `Collection<Item, any, any>` |         | The collection to show. Its sort, page and status are read and written through the model. |
| `items?`             | `never`                      |         | Not available with a collection.                                                          |
| `key?`               | `never`                      |         | Not available with a collection: the collection owns the item keys.                       |
| `selected?`          | `never`                      |         | Not available with a collection: create it with a `selection` option instead.             |
| `selectable?`        | `never`                      |         | Not available with a collection: create it with a `selection` option instead.             |
| `onselectionchange?` | `never`                      |         | Not available with a collection: create it with a `selection` option instead.             |

**Alternative 2**

| Member               | Type                                                                  | Default        | Description                                                                                                                                                                                                            |
| -------------------- | --------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection?`        | `never`                                                               |                | Not available with plain items.                                                                                                                                                                                        |
| `items`              | `readonly Item[]`                                                     |                | The rows. The table sorts them in memory by the columns that have `sort`.                                                                                                                                              |
| `key`                | `(item: Item, index: number) => CollectionKey`                        |                | Reads the unique key of an item.                                                                                                                                                                                       |
| `selected?`          | `ReadonlySet<CollectionKey>`                                          | `an empty set` | The selected keys, with `selection`. Bindable: the table writes a new set when the user changes the selection, and shows the keys it holds. Keys of rows that are not in `items` stay.                                 |
| `selectable?`        | `(item: Item) => boolean \| string`                                   |                | Tells whether a row can be selected: `true`, or `false` or the reason it cannot, which names its disabled checkbox. Without it every row can. A row that stops being selectable stays selected until it is deselected. |
| `onselectionchange?` | `(next: ReadonlySet<CollectionKey>, change: SelectionChange) => void` |                | Called with the new keys and what changed, after the user changes the selection and `selected` was written, but not when nothing would change.                                                                         |

### TableTemplates<Item, Id extends string>

Optional snippets and callbacks that customise a `Table`'s presentation, not its
structure.

| Member            | Type                                                                                                       | Default       | Description                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cell?`           | `Snippet<[item: Item, column: TableColumn<Item, Id>, context: TableCellContext]>`                          |               | Renders a cell in place of its column's `value`.                                                                                                                               |
| `empty?`          | `Snippet<[context: { columnCount: number }]>`                                                              |               | Renders the content of the full-width empty row. It replaces `labels.empty`. `columnCount` is the number of columns the row spans, with the checkbox column when there is one. |
| `rowAttributes?`  | `( item: Item, context: TableRowContext ) => HTMLAttributes<HTMLTableRowElement> \| undefined`             |               | Returns attributes for the native `<tr>` of a row. `data-no-row-open` (other than `false` or `'false'`) makes the row not activatable.                                         |
| `cellAttributes?` | `( item: Item, column: TableColumn<Item, Id>, context: TableRowContext ) => HTMLTdAttributes \| undefined` |               | Returns attributes for the native cell, a `<td>` or the `<th>` of a `rowHeader` column. The table's own attributes win, and `colspan` is ignored.                              |
| `onrowactivate?`  | `(item: Item, context: TableRowContext, event: MouseEvent) => void`                                        |               | Called when a row is activated by a click on non-interactive content or by its activation button. Giving it makes rows `data-activatable`.                                     |
| `rowLabel?`       | `(item: Item) => string`                                                                                   | `String(key)` | The name of a row for its activation button and its checkbox.                                                                                                                  |

### TableCellContext

What a `Table` tells about a cell to its `cell` snippet and `cellAttributes`.

| Member        | Type            | Default | Description                                                                                                                                                                                                                                                          |
| ------------- | --------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`         | `CollectionKey` |         | The key of the row's item.                                                                                                                                                                                                                                           |
| `index`       | `number`        |         | The zero-based position of the row on the shown page.                                                                                                                                                                                                                |
| `rowIndex`    | `number`        |         | The one-based position of the row in the whole collection, counting earlier pages. The header is not counted: the row's `aria-rowindex` is this plus one.                                                                                                            |
| `activatable` | `boolean`       |         | Whether activating the row calls `onrowactivate`. In `rowAttributes` it only says whether `onrowactivate` is given, because that callback is what can lock the row with `data-no-row-open`; in `cell`, `cellAttributes` and `onrowactivate` a locked row is `false`. |
| `value`       | `unknown`       |         | What the column's `value` returned for the row's item.                                                                                                                                                                                                               |

### TableRowContext

What a `Table` tells about a row to its snippets and attribute callbacks.

| Member        | Type            | Default | Description                                                                                                                                                                                                                                                          |
| ------------- | --------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`         | `CollectionKey` |         | The key of the row's item.                                                                                                                                                                                                                                           |
| `index`       | `number`        |         | The zero-based position of the row on the shown page.                                                                                                                                                                                                                |
| `rowIndex`    | `number`        |         | The one-based position of the row in the whole collection, counting earlier pages. The header is not counted: the row's `aria-rowindex` is this plus one.                                                                                                            |
| `activatable` | `boolean`       |         | Whether activating the row calls `onrowactivate`. In `rowAttributes` it only says whether `onrowactivate` is given, because that callback is what can lock the row with `data-no-row-open`; in `cell`, `cellAttributes` and `onrowactivate` a locked row is `false`. |

### TableName

A Table's name: a visible `caption`, or exactly one of `aria-label` and `aria-labelledby`.

```ts
type TableName =
	| ({
			caption: SnippetOrLabel;
	  } & {
			'aria-label'?: never;
			'aria-labelledby'?: never;
	  })
	| ({
			caption?: never;
	  } & AccessibleName);
```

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

### TableLabels

The texts and accessible names of a Table's parts. A partial set is merged over the English
defaults.

| Member           | Type                                       | Default                                                                        | Description                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `empty`          | `string`                                   | `'No results'`                                                                 | The text of the full-width row shown when there are no rows.                                                                                                                                                       |
| `activateRow`    | `(name: string) => string`                 | `'Open row 7' for a row named 7`                                               | The accessible name of a row's hidden activation button, given the row's name from `rowLabel`.                                                                                                                     |
| `selectAll`      | `string`                                   | `'Select all rows'`                                                            | The accessible name of the select-all checkbox, which selects the rows of the shown page.                                                                                                                          |
| `selectRow`      | `(name: string) => string`                 | `'Select row 7' for a row named 7`                                             | The accessible name of a row's checkbox, given the row's name from `rowLabel`.                                                                                                                                     |
| `unavailableRow` | `(name: string, reason: string) => string` | `'Row 7 cannot be selected: Locked' for a row named 7 and the reason 'Locked'` | The accessible name of the disabled checkbox of a row that cannot be selected, given the row's name and the reason `selectable` returned. A row that cannot be selected and has no reason is named by `selectRow`. |

## Examples

### Items with sorting

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
</script>

<div class="frame">
	<Table caption="Accounts" items={accounts.slice(0, 6)} key={(account) => account.id} {columns} />
</div>
```

### Compact

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
</script>

<div class="frame">
	<Table
		caption="Accounts"
		density="compact"
		items={accounts.slice(0, 6)}
		key={(account) => account.id}
		{columns}
	/>
</div>
```

### Collection with pagination

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { createCollection, localSource, sortBy } from '@tosic/uikit-svelte/collection';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	const sorts = {
		name: sortBy<Account>({ label: 'Account', value: (account) => account.name }),
		owner: sortBy<Account>({ label: 'Owner', value: (account) => account.owner }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const paged = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		sort: sorts,
		pageSize: 8
	});
</script>

<div class="frame">
	<Table caption="All accounts" collection={paged} {columns} />
	<Pagination collection={paged} status aria-label="Account pages" />
</div>
```

### Async loading

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { Button } from '@tosic/uikit-svelte/button';
	import { createCollection, sortBy, type SortKey } from '@tosic/uikit-svelte/collection';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	const sorts = {
		name: sortBy<Account>({ label: 'Account', value: (account) => account.name }),
		owner: sortBy<Account>({ label: 'Owner', value: (account) => account.owner }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	function compareBy(sort: SortKey | undefined): (left: Account, right: Account) => number {
		const field = (sort?.id ?? 'id') as keyof Account;
		const direction = sort?.direction === 'descending' ? -1 : 1;

		return (left, right) =>
			direction * (left[field] < right[field] ? -1 : Number(left[field] > right[field]));
	}
	let loads = $state(0);
	const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	const remote = createCollection({
		key: (account: Account) => account.id,
		sort: sorts,
		pageSize: 8,
		source: async (query, signal) => {
			const rows = [...accounts].sort(compareBy(query.sort[0]));
			const start = (query.page - 1) * (query.pageSize as number);

			loads += 1;
			await delay(1200);
			signal.throwIfAborted();

			return { items: rows.slice(start, start + (query.pageSize as number)), total: rows.length };
		}
	});
</script>

<div class="frame">
	<Table caption="Accounts from the server" collection={remote} {columns} />
	<div class="row">
		<Pagination collection={remote} status aria-label="Server pages" />
		<Button label="Refresh" variant="secondary" onclick={() => remote.refresh()} />
	</div>
	<p>status: {remote.status}, loads: {loads}</p>
</div>
```

### Empty

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
</script>

<div class="frame">
	<Table
		caption="Closed accounts"
		items={[] as Account[]}
		key={(account) => account.id}
		{columns}
	/>
	<Table
		aria-label="Closed accounts, custom message"
		items={[] as Account[]}
		key={(account) => account.id}
		{columns}
	>
		{#snippet empty()}Nothing here. Closed accounts appear after the month ends.{/snippet}
	</Table>
</div>
```

### Row activation

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	let opened = $state('nothing yet');
</script>

<div class="frame">
	<Table
		caption="Accounts, click a row or tab to its hidden button"
		items={accounts.slice(0, 6)}
		key={(account) => account.id}
		{columns}
		rowLabel={(account) => account.name}
		onrowactivate={(account) => (opened = account.name)}
	/>
	<p>opened: {opened}</p>
</div>
```

### Custom cells

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';
	import { Badge } from '@tosic/uikit-svelte/badge';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	let opened = $state('nothing yet');
</script>

<div class="frame">
	<Table
		caption="Accounts with custom cells"
		items={accounts.slice(0, 6)}
		key={(account) => account.id}
		{columns}
		onrowactivate={(account) => (opened = account.name)}
		rowLabel={(account) => account.name}
	>
		{#snippet cell(account, column, context)}
			{#if column.id === 'status'}
				<Badge
					variant={account.status === 'active'
						? 'success'
						: account.status === 'frozen'
							? 'warning'
							: 'neutral'}
				>
					{account.status}
				</Badge>
			{:else if column.id === 'owner'}
				<a href="#owner-{account.id}">{account.owner}</a>
			{:else if column.id === 'balance'}
				{money.format(account.balance)}
			{:else}
				{context.value}
			{/if}
		{/snippet}
	</Table>
	<p>opened: {opened}</p>
</div>
```

### Selection

```svelte
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-svelte/collection';
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	let chosen = $state<ReadonlySet<CollectionKey>>(new Set());
</script>

<div class="frame">
	<Table
		caption="Accounts, tick the rows to select"
		items={accounts.slice(0, 6)}
		key={(account) => account.id}
		{columns}
		selection
		bind:selected={chosen}
	/>
	<p>
		{chosen.size} of 6 selected. Shift+click, or Shift+Space on a focused checkbox, selects the rows from
		the last one toggled.
	</p>
</div>
```

### Selection across pages

```svelte
<script lang="ts">
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { Button } from '@tosic/uikit-svelte/button';
	import { createCollection, localSource, sortBy } from '@tosic/uikit-svelte/collection';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	const sorts = {
		name: sortBy<Account>({ label: 'Account', value: (account) => account.name }),
		owner: sortBy<Account>({ label: 'Owner', value: (account) => account.owner }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const picking = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		sort: sorts,
		pageSize: 8,
		selection: {}
	});
</script>

<div class="frame">
	<Table caption="All accounts" collection={picking} {columns} selection />
	<div class="row">
		<Pagination collection={picking} status aria-label="Account pages" />
		<span>{picking.selection?.keys.size} selected on every page</span>
		<Button label="Clear" variant="secondary" onclick={() => picking.selection?.clear()} />
	</div>
	<p>
		Select-all takes the shown page and leaves the other pages' rows as they are. Shift+click, or
		Shift+Space, selects a range within the page.
	</p>
</div>
```

### Rows that cannot be selected

```svelte
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-svelte/collection';
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	const locked = (account: Account) =>
		account.status === 'closed' ? 'Closed accounts cannot be changed' : true;
	let unlocked = $state<ReadonlySet<CollectionKey>>(new Set());
</script>

<div class="frame">
	<Table
		caption="Accounts, closed ones are locked"
		items={accounts.slice(0, 10)}
		key={(account) => account.id}
		{columns}
		selection
		selectable={locked}
		bind:selected={unlocked}
	/>
	<p>
		{unlocked.size} selected. A locked row has a disabled checkbox named with its reason, and select-all
		and Shift+click ranges skip it.
	</p>
</div>
```

### Selection with row activation

```svelte
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-svelte/collection';
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};
	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	let opened = $state('nothing yet');
	let activated = $state<ReadonlySet<CollectionKey>>(new Set());
</script>

<div class="frame">
	<Table
		caption="Accounts, click a row to open it, tick its checkbox to select it"
		items={accounts.slice(0, 6)}
		key={(account) => account.id}
		{columns}
		selection
		bind:selected={activated}
		rowLabel={(account) => account.name}
		onrowactivate={(account) => (opened = account.name)}
	/>
	<p>
		opened: {opened}, selected: {activated.size}. A click on a checkbox cell never opens a row.
	</p>
</div>
```
