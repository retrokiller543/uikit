# Nav

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/nav`, `@tosic/uikit-svelte`.

## API

### Nav

A router-agnostic navigation landmark: a native `<nav>` holding labelled groups of links and
actions. Name it with `aria-label` or `aria-labelledby`. Give `groups`
(`{ id, label, items, collapsible?, defaultOpen? }`) of items
(`{ id, label, href?, onclick?, current?, disabled?, reason?, description? }`) for the complete UI.
Nav does not resolve routes or know which page is open: set `current` yourself.

An item is a real `<a>` when it has an `href`. It is a real `<button type="button">` when it has
an `onclick`, is `disabled` or has no `href`. The current item carries `aria-current="page"`. A
disabled item's `reason` is visually hidden and linked to it through `aria-describedby`.

Each group is a heading and a list the heading names. A `collapsible` group's heading holds a
button with `aria-expanded` and `aria-controls` that shows and hides the list, starting open
unless `defaultOpen` is `false`; the group keeps its own open state.

The optional `item`, `icon` and `badge` snippets render an item's label, a decorative leading
icon and a trailing count or status. The component keeps every list, link and button.
`orientation` is exposed as `data-orientation` and lines the groups, and the items of each list, up
in a column (`'vertical'`, the default) or a row (`'horizontal'`) without a theme.

The component ships no look. A theme styles `[data-ui-nav]`, `[data-ui-nav-group]` (with
`data-collapsible` and `data-state`), `[data-ui-nav-group-label]`, `[data-ui-nav-list]`,
`[data-ui-nav-item]` (with `data-current` and `data-disabled`), `[data-ui-nav-link]` and the item
parts `-icon`, `-text`, `-label`, `-description` and `-badge`.

**Example**

```svelte
<Nav
	aria-label="Main"
	groups={[
		{
			id: 'ledger',
			label: 'Ledger',
			items: [
				{ id: 'overview', label: 'Overview', href: '/', current: true },
				{ id: 'import', label: 'Import', onclick: openImport }
			]
		}
	]}
/>
```

**Props:** `NavProps`

### NavProps<Groups extends readonly NavGroup[] = readonly NavGroup[]>

Props of `Nav`. Other attributes, `class` included, go to the `<nav>`.

| Member         | Type                         | Default      | Description                                                                                                                                                                                                                       |
| -------------- | ---------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orientation?` | `'vertical' \| 'horizontal'` | `'vertical'` | Which way the groups, and the items in each list, line up: a column when `'vertical'`, a row when `'horizontal'`. Exposed as `data-orientation`. Nav does not change its keyboard behaviour: every link and button is a tab stop. |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `role`, `aria-label`, `aria-labelledby` and every member of `DataDrivenAuthoring<NavSource<Groups>, NavTemplates<Groups[number]['items'][number]>>`.

Takes exactly one alternative of `AccessibleName`.

### NavGroup

A labelled group of items in a `Nav`.

| Member         | Type                 | Default | Description                                                                          |
| -------------- | -------------------- | ------- | ------------------------------------------------------------------------------------ |
| `id`           | `string`             |         | Stable, unique identity, used for keyed rendering.                                   |
| `label`        | `string`             |         | Visible heading, which also names the group's list.                                  |
| `items`        | `readonly NavItem[]` |         | The group's items, in order.                                                         |
| `collapsible?` | `boolean`            | `false` | Lets the heading collapse the list, through the same open-state model as Disclosure. |
| `defaultOpen?` | `boolean`            | `true`  | Whether a collapsible group starts open. Only a collapsible group has an open state. |

### NavItem

One destination or action of a `Nav`. A link when it has an `href`; a button when it has
an `onclick`, is `disabled` or has no `href`. Extend it with your own fields (a count, an icon
name): the snippets receive the whole item.

| Member         | Type                          | Default | Description                                                                                      |
| -------------- | ----------------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| `id`           | `string`                      |         | Stable, unique identity within its group, used for keyed rendering.                              |
| `label`        | `string`                      |         | Visible text, used when no `item` snippet is given.                                              |
| `href?`        | `string`                      |         | Destination. Nav does not resolve routes: pass the final URL.                                    |
| `onclick?`     | `(event: MouseEvent) => void` |         | Makes the item an action `<button>`, even when it also has an `href`.                            |
| `current?`     | `boolean`                     | `false` | Marks the item as the current destination (`aria-current="page"`). Nav never infers it.          |
| `disabled?`    | `boolean`                     | `false` | Prevents activation. A disabled item is a disabled `<button>`, whatever its `href`.              |
| `reason?`      | `string`                      |         | Why a disabled item is unavailable. It is visually hidden and linked through `aria-describedby`. |
| `description?` | `string`                      |         | Supplementary text shown below the label.                                                        |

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

### NavSource<Groups extends readonly NavGroup[]>

The data a `Nav` renders.

| Member   | Type     | Default | Description           |
| -------- | -------- | ------- | --------------------- |
| `groups` | `Groups` |         | The groups, in order. |

### NavTemplates<Item extends NavItem>

How a `Nav` lets a consumer customize its items.

| Member   | Type                   | Default | Description                                                                                    |
| -------- | ---------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `item?`  | `NavItemSnippet<Item>` |         | Renders one item's label in place of `item.label`, inside the link or button.                  |
| `icon?`  | `NavItemSnippet<Item>` |         | Renders an item's leading icon. It sits in an `aria-hidden` wrapper, so it must be decorative. |
| `badge?` | `NavItemSnippet<Item>` |         | Renders an item's trailing count or status, such as an unread number.                          |

### NavItemSnippet<Item extends NavItem = NavItem>

A `Nav` snippet that renders something about one item.

```ts
type NavItemSnippet<Item extends NavItem = NavItem> = Snippet<[Item, NavItemState]>;
```

### NavItemState

What a `Nav`'s snippets receive about the item they render.

| Member     | Type      | Default | Description                                  |
| ---------- | --------- | ------- | -------------------------------------------- |
| `current`  | `boolean` |         | Whether the item is the current destination. |
| `disabled` | `boolean` |         | Whether the item is disabled.                |

## Examples

### Default

```svelte
<script lang="ts">
	import { Nav } from '@tosic/uikit-svelte/nav';

	let imports = $state(0);
	const groups = $derived([
		{
			id: 'ledger',
			label: 'Ledger',
			items: [
				{ id: 'overview', label: 'Overview', href: '#overview', current: true },
				{
					id: 'accounts',
					label: 'Accounts',
					href: '#accounts',
					description: 'Checking and savings'
				},
				{
					id: 'import',
					label: `Import (${imports})`,
					onclick: () => (imports += 1)
				},
				{
					id: 'reports',
					label: 'Reports',
					href: '#reports',
					disabled: true,
					reason: 'Reports need an upgrade'
				}
			]
		},
		{
			id: 'tools',
			label: 'Tools',
			collapsible: true,
			items: [
				{ id: 'rules', label: 'Rules', href: '#rules' },
				{ id: 'tags', label: 'Tags', href: '#tags' }
			]
		},
		{
			id: 'archive',
			label: 'Archive',
			collapsible: true,
			defaultOpen: false,
			items: [{ id: 'old', label: 'Closed books', href: '#old' }]
		}
	]);
</script>

<Nav aria-label="Main" {groups} orientation="vertical" />
```

### Icons and badges

```svelte
<script lang="ts">
	import { Nav } from '@tosic/uikit-svelte/nav';

	const counted = [
		{
			id: 'inbox',
			label: 'Mailbox',
			items: [
				{ id: 'inbox', label: 'Inbox', href: '#inbox', current: true, icon: '✉', count: 12 },
				{ id: 'sent', label: 'Sent', href: '#sent', icon: '➤', count: 0 }
			]
		}
	];
</script>

<Nav aria-label="Mailbox" groups={counted}>
	{#snippet icon(entry)}{entry.icon}{/snippet}
	{#snippet badge(entry)}{entry.count}{/snippet}
</Nav>
```

### Horizontal

```svelte
<script lang="ts">
	import { Nav } from '@tosic/uikit-svelte/nav';

	const sections = ['Accounts', 'Budgets', 'Reports'].map((label) => ({
		id: label.toLowerCase(),
		label,
		items: [{ id: 'overview', label: `${label} overview`, href: `#${label.toLowerCase()}` }]
	}));
</script>

<Nav aria-label="Sections" groups={sections} orientation="horizontal" />
```
