# Pagination

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/pagination`.

The exports of [`@tosic/uikit-svelte/collection`](../reference/collection.md) are documented on their own reference page.

## API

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

## Examples

### Model

```svelte
<script lang="ts">
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { createCollection, localSource } from '@tosic/uikit-svelte/collection';

	type Account = { id: number; name: string };
	const accounts: Account[] = Array.from({ length: 87 }, (_, index) => ({
		id: index + 1,
		name: `Account ${index + 1}`
	}));
	const collection = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		pageSize: 10
	});
</script>

<div class="frame">
	<ul>
		{#each collection.result.entries as { item: account, key } (key)}
			<li>{account.name}</li>
		{/each}
	</ul>
	<Pagination {collection} aria-label="Accounts pages" />
</div>
```

### Standalone

```svelte
<script lang="ts">
	import { Pagination } from '@tosic/uikit-svelte/pagination';

	let page = $state(4);
	let reported = $state('none');
</script>

<div class="frame">
	<Pagination
		bind:page
		pages={12}
		aria-label="Standalone pages"
		onpagechange={({ page, previousPage }) => (reported = `${previousPage} to ${page}`)}
	/>
	<p>page: {page}, last change: {reported}</p>
</div>
```

### Links

```svelte
<script>
	import { Pagination } from '@tosic/uikit-svelte/pagination';
</script>

<div class="frame">
	<Pagination page={3} pages={8} href={(target) => `#page-${target}`} aria-label="Link pages" />
	<Pagination page={1} pages={8} href={(target) => `#page-${target}`} aria-label="At the start" />
</div>
```

### Status and page sizes

```svelte
<script lang="ts">
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { createCollection, localSource } from '@tosic/uikit-svelte/collection';

	type Account = { id: number; name: string };
	const accounts: Account[] = Array.from({ length: 87 }, (_, index) => ({
		id: index + 1,
		name: `Account ${index + 1}`
	}));
	const sized = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		pageSize: 10
	});
</script>

<div class="frame">
	<ul>
		{#each sized.result.entries as { item: account, key } (key)}
			<li>{account.name}</li>
		{/each}
	</ul>
	<Pagination
		collection={sized}
		status
		pageSizes={[5, 10, 25, Infinity]}
		aria-label="Sized pages"
	/>
</div>
```

### Wide range

```svelte
<script>
	import { Pagination } from '@tosic/uikit-svelte/pagination';
</script>

<div class="frame">
	<Pagination page={20} pages={40} siblings={2} boundaries={2} aria-label="Wide range" />
</div>
```

### Disabled

```svelte
<script>
	import { Pagination } from '@tosic/uikit-svelte/pagination';
</script>

<div class="frame">
	<Pagination page={3} pages={8} disabled aria-label="Disabled buttons" />
	<Pagination
		page={3}
		pages={8}
		disabled
		href={(target) => `#page-${target}`}
		aria-label="Disabled links"
	/>
</div>
```
