# PageHeader

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/badge`, `@tosic/uikit-svelte/breadcrumbs`, `@tosic/uikit-svelte/button`, `@tosic/uikit-svelte/page-header`, `@tosic/uikit-svelte`.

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

### PageHeader

The top of a page: a native `<header>` with an optional breadcrumb trail, eyebrow, the title,
a description, metadata and page-level actions. Every part is a snippet, and only `title` is
required. Render the heading inside `title` yourself, so the level fits the page outline; the
header owns no route or action behaviour.

The document order is breadcrumbs, eyebrow, title, description, metadata, then actions, so
reading and tabbing reach the title before the controls. A theme decides where they sit.

The component ships no look. A theme styles `[data-ui-page-header]` and its parts:
`-breadcrumbs`, `-main` (the title block and actions, side by side), `-copy` (the title block),
`-eyebrow`, `-title`, `-description`, `-metadata` and `-actions`.

**Example**

```svelte
<PageHeader>
	{#snippet eyebrow()}Banking{/snippet}
	{#snippet title()}<h1>Checking account</h1>{/snippet}
	{#snippet description()}Everyday spending.{/snippet}
	{#snippet actions()}<button type="button">Export</button>{/snippet}
</PageHeader>
```

**Props:** `PageHeaderProps`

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

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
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

### PageHeaderProps

Props of `PageHeader`. Other attributes, `class` included, go to the `<header>`.

| Member         | Type      | Default | Description                                                                                         |
| -------------- | --------- | ------- | --------------------------------------------------------------------------------------------------- |
| `breadcrumbs?` | `Snippet` |         | A breadcrumb trail shown above the title, normally a Breadcrumbs.                                   |
| `eyebrow?`     | `Snippet` |         | Short context text shown above the title, such as a section name.                                   |
| `title`        | `Snippet` |         | The page title. Render the heading element yourself: the level is yours to pick.                    |
| `description?` | `Snippet` |         | Supporting text shown below the title.                                                              |
| `metadata?`    | `Snippet` |         | Supplementary facts shown below the description, such as a status or a date.                        |
| `actions?`     | `Snippet` |         | Page-level controls shown beside the title: buttons, menus. The header does not manage their focus. |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `title`.

## Examples

### Title only

```svelte
<script>
	import { PageHeader } from '@tosic/uikit-svelte/page-header';
</script>

<PageHeader>
	{#snippet title()}<h1>Accounts</h1>{/snippet}
</PageHeader>
```

### Complete

```svelte
<script>
	import { PageHeader } from '@tosic/uikit-svelte/page-header';
	import { Breadcrumbs } from '@tosic/uikit-svelte/breadcrumbs';
	import { Badge } from '@tosic/uikit-svelte/badge';
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<PageHeader>
	{#snippet breadcrumbs()}
		<Breadcrumbs
			aria-label="Breadcrumb"
			items={[
				{ id: 'home', label: 'Home', href: '#home' },
				{ id: 'accounts', label: 'Accounts', href: '#accounts' },
				{ id: 'checking', label: 'Checking account' }
			]}
		/>
	{/snippet}
	{#snippet eyebrow()}Banking{/snippet}
	{#snippet title()}<h1>Checking account</h1>{/snippet}
	{#snippet description()}Everyday spending, paid out of your salary.{/snippet}
	{#snippet metadata()}<Badge variant="success">Reconciled</Badge> Updated today{/snippet}
	{#snippet actions()}
		<Button variant="secondary" label="Export" />
		<Button label="New transfer" />
	{/snippet}
</PageHeader>
```

### Long title

```svelte
<script>
	import { PageHeader } from '@tosic/uikit-svelte/page-header';
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<div style="max-width: 28rem">
	<PageHeader>
		{#snippet title()}
			<h1>A deliberately long account title that wraps instead of pushing the actions away</h1>
		{/snippet}
		{#snippet actions()}<Button label="Export" />{/snippet}
	</PageHeader>
</div>
```
