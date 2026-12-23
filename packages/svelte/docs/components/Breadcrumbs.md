# Breadcrumbs

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/breadcrumbs`, `@tosic/uikit-svelte`.

## API

### Breadcrumbs

A breadcrumb trail: a native `<nav>` landmark holding an ordered list. Name the landmark with
`aria-label` or `aria-labelledby`. Give `items` (`{ id, label, href?, current? }`) for the
complete UI; Breadcrumbs does not infer routes or collapse long trails.

An item with an `href` is a native link; one without is plain text. Exactly one item is the
current page and carries `aria-current="page"` on its link or text: the one marked `current`, or
the last when none is. Blank or duplicate ids, and more than one `current` item, throw.
Separators sit between items, are `aria-hidden` and default to `/`.

The optional `item` and `separator` snippets change what a step and a separator show. The
component keeps every `<li>`, link, identity and `aria-current`.

The component ships no look. A theme styles `[data-ui-breadcrumbs]`, its list, and
`[data-ui-breadcrumbs-item]` (with `data-current` on the current one) and
`[data-ui-breadcrumbs-separator]`.

**Example**

```svelte
<Breadcrumbs
	aria-label="Breadcrumb"
	items={[
		{ id: 'home', label: 'Home', href: '/' },
		{ id: 'accounts', label: 'Accounts', href: '/accounts' },
		{ id: 'checking', label: 'Checking account' }
	]}
/>
```

**Props:** `BreadcrumbsProps`

### BreadcrumbsProps<Items extends readonly BreadcrumbItem[] = readonly BreadcrumbItem[]>

Props of `Breadcrumbs`. Other attributes, `class` included, go to the `<nav>`.

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `role`, `aria-current`, `aria-label`, `aria-labelledby` and every member of `DataDrivenAuthoring<BreadcrumbsSource<Items>, BreadcrumbsTemplates<Items[number]>>`.

Takes exactly one alternative of `AccessibleName`.

### BreadcrumbItem

One step of a `Breadcrumbs` trail. Extend it with your own fields; the templates receive the whole item.

| Member     | Type      | Default | Description                                                                                         |
| ---------- | --------- | ------- | --------------------------------------------------------------------------------------------------- |
| `id`       | `string`  |         | Stable, non-empty, unique identity, used for keyed rendering and to name the current item.          |
| `label`    | `string`  |         | Visible text, used when no `item` template is given.                                                |
| `href?`    | `string`  |         | Link destination. Breadcrumbs does not infer or resolve routes. Without one the step is plain text. |
| `current?` | `boolean` | `false` | Declares the current page. When no item does, the last one is current. At most one item may.        |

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

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### BreadcrumbsSource<Items extends readonly BreadcrumbItem[]>

The data a `Breadcrumbs` renders.

| Member  | Type    | Default | Description                                                                                   |
| ------- | ------- | ------- | --------------------------------------------------------------------------------------------- |
| `items` | `Items` |         | The trail, in order. Ids must be non-empty and unique, and at most one item may be `current`. |

### BreadcrumbsTemplates<Item extends BreadcrumbItem>

How a `Breadcrumbs` lets a consumer customize its steps.

| Member       | Type                               | Default | Description                                                                    |
| ------------ | ---------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `item?`      | `BreadcrumbItemSnippet<Item>`      |         | Renders one step's contents inside its link or text, in place of `item.label`. |
| `separator?` | `BreadcrumbSeparatorSnippet<Item>` |         | Renders the decorative content between two steps, in place of `/`.             |

### BreadcrumbItemSnippet<Item extends BreadcrumbItem = BreadcrumbItem>

The `item` snippet of `Breadcrumbs`.

```ts
type BreadcrumbItemSnippet<Item extends BreadcrumbItem = BreadcrumbItem> = Snippet<
	[Item, BreadcrumbItemContext<Item['id']>]
>;
```

### BreadcrumbItemContext<Id extends string = string>

What the `item` template receives about the step it renders.

| Member    | Type      | Default | Description                            |
| --------- | --------- | ------- | -------------------------------------- |
| `id`      | `Id`      |         | The item's `id`.                       |
| `index`   | `number`  |         | Zero-based position in the trail.      |
| `count`   | `number`  |         | Number of items in the trail.          |
| `current` | `boolean` |         | Whether this item is the current page. |

### BreadcrumbSeparatorSnippet<Item extends BreadcrumbItem = BreadcrumbItem>

The `separator` snippet of `Breadcrumbs`.

```ts
type BreadcrumbSeparatorSnippet<Item extends BreadcrumbItem = BreadcrumbItem> = Snippet<
	[BreadcrumbSeparatorContext<Item>]
>;
```

### BreadcrumbSeparatorContext<Item extends BreadcrumbItem = BreadcrumbItem>

What the `separator` template receives about the gap it renders.

| Member         | Type     | Default | Description                                                                      |
| -------------- | -------- | ------- | -------------------------------------------------------------------------------- |
| `index`        | `number` |         | Zero-based position of the separator: 0 sits between the first and second items. |
| `previousItem` | `Item`   |         | The item before the separator.                                                   |
| `nextItem`     | `Item`   |         | The item after the separator.                                                    |

## Examples

### Default

```svelte
<script lang="ts">
	import { Breadcrumbs } from '@tosic/uikit-svelte/breadcrumbs';

	const trail = [
		{ id: 'home', label: 'Home', href: '#home' },
		{ id: 'accounts', label: 'Accounts', href: '#accounts' },
		{ id: 'checking', label: 'Checking account' }
	];
</script>

<Breadcrumbs aria-label="Breadcrumb" items={trail} />
```

### Explicit current item

```svelte
<script lang="ts">
	import { Breadcrumbs } from '@tosic/uikit-svelte/breadcrumbs';

	const explicit = [
		{ id: 'home', label: 'Home', href: '#home' },
		{ id: 'accounts', label: 'Accounts', href: '#accounts', current: true },
		{ id: 'checking', label: 'Checking account', href: '#checking' }
	];
</script>

<Breadcrumbs aria-label="Breadcrumb" items={explicit} />
```

### Templates

```svelte
<script lang="ts">
	import { Breadcrumbs } from '@tosic/uikit-svelte/breadcrumbs';

	const typed = [
		{ id: 'home', label: 'Home', href: '#home', icon: '⌂' },
		{ id: 'reports', label: 'Reports', href: '#reports', icon: '▤' },
		{ id: 'annual', label: 'Annual report', icon: '★' }
	];
</script>

<Breadcrumbs aria-label="Breadcrumb" items={typed}>
	{#snippet item(entry, { current })}
		<span aria-hidden="true">{entry.icon}</span>
		{entry.label}{current ? ' (you are here)' : ''}
	{/snippet}
	{#snippet separator()}›{/snippet}
</Breadcrumbs>
```
