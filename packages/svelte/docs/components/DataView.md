# DataView

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`, `@tosic/uikit-svelte/button`, `@tosic/uikit-svelte/data-view`, `@tosic/uikit-svelte/virtual`, `@tosic/uikit-svelte`.

The exports of [`@tosic/uikit-svelte/collection`](../reference/collection.md) are documented on their own reference page.

## API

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

### DataView

One list or grid of items. Give it a `collection`, or plain `items` with a `key`, an `item`
snippet that renders the content of one item in either layout, and a `listProps` name. `class`
and every other attribute go to the root `<div>`; `listProps` go to the `role="list"` element.

The items are `role="listitem"` elements in both layouts, each with `aria-posinset` and
`aria-setsize` that count across pages. `layout` (`'list'` or `'grid'`) is bindable, and `toggle`
adds a ToggleGroup, named by `labels.toggle`, that switches it and calls `onlayoutchange`. The
list is `aria-busy` while the collection loads or refreshes. When there are no items an empty
item inside the list shows `labels.empty`, or the `empty` snippet. A `placeholder` snippet with one
root element is emitted as `<template data-ui-skeleton-template>`; it shows only when the
`skeleton()` attachment is attached to the list through `listProps`. `itemAttributes`
adds attributes to an item, but never replaces the view's own. An item keeps its element, and
so its input state, when the order or the layout changes.

`reorderable` adds a handle button to every item, named by `labels.reorder` and `itemLabel`.
Space or Enter on the handle picks the item up, Space or Enter drops it and Escape cancels. In
the list ArrowUp and ArrowDown move it; in the grid ArrowLeft and ArrowRight do, following the
reading direction; a drag with the pointer works too, from the handle or, with
`{ pointer: 'item' }`, from anywhere on the item for a mouse or pen. The move shows at once and
is passed to `onreorder`; when that throws or rejects the move is undone and `onreordererror`
is called. It works with plain `items` and with a collection, and is off, the handle staying
focusable with `aria-disabled`, while the collection is sorted, loading or storing a move.
`data-reorderable` is set on the root.

With `selection`, every item holds a checkbox, and a select-all checkbox sits between the
layout toggle and the list, outside it, so it is not an item. Select-all selects the items of
the shown page and is checked, indeterminate or unchecked as all, some or none of them are
selected; selected items of other pages stay. It is disabled when no item of the page can be
selected. Shift+click or Shift+Space selects the range from the item toggled last. An item that
`selectable` rejects has a disabled checkbox named with the reason, and select-all and ranges
leave it as it is. Selection is by key, so it survives a reorder and a layout change. With a
`collection`, create it with the `selection` option, which owns the selected keys and
`onchange`; with plain `items`, use `bind:selected` (a `ReadonlySet` of keys), `selectable` and
`onselectionchange`. The `item` snippet gets `selected` and `disabled` in its context. A
checkbox never starts a drag or picks the item up, with the handle and with
`{ pointer: 'item' }`, and a press anywhere in its part does not start one either. The
checkboxes belong to no form, so a surrounding form neither submits nor resets them.

With a `virtualizer`, made by `createVirtualizer` from `@tosic/uikit-svelte/virtual`, a view with
more loaded items than its `threshold` (200) renders only the items in view. The list has
`data-virtual` and scrolls, so give it a height; without one it grows to show every item. Space
the items with `gap`, not with margins. The item that holds focus stays rendered with the items
next to it, so Tab and Shift+Tab reach every item, and the items of a grid keep their element
when the number of columns changes. A grid row is as tall as its tallest item. Positions, counts, select-all and
ranges cover all loaded items. A `reorderable` view renders every item. On the server every item
is rendered, unless the virtualizer has an `initialRect`: then the first range is.

The component ships only structural CSS: the grid's tracks are as wide as
`--ui-data-view-min-item-width` (16rem), and a virtual list scrolls. A theme styles
`[data-ui-data-view]`, its `toggle`, `list`, `item`, `empty`, `handle`, `select-all` and `select`
parts (the last two are the elements holding the checkboxes, which are the kit's Checkbox, styled
by its own parts), and the `data-layout`, `data-status`, `data-reorderable`, `data-selected`,
`data-unavailable` and `data-virtual` states. The `spacer` parts, with `data-position` (`before`,
`between` or `after`), stand in for items that are not rendered; leave their size alone. While
items are reordered it also styles the sortable's `data-ui-sortable-dragging`,
`data-ui-sortable-target` and `data-ui-sortable-placement`.

**Example: A collection as a list or a grid**

```svelte
<DataView collection={products} listProps={{ 'aria-label': 'Products' }} toggle bind:layout>
	{#snippet item(product, { layout })}
		<h3>{product.name}</h3>
		{#if layout === 'list'}<p>{product.summary}</p>{/if}
	{/snippet}
</DataView>
```

**Example: Reordering, stored by the app**

```svelte
<DataView
	collection={products}
	listProps={{ 'aria-label': 'Products' }}
	reorderable
	itemLabel={(product) => product.name}
	onreorder={({ item, intent }) => save(item.id, intent.toIndex)}
	onreordererror={(error) => toast('Could not save the order')}
>
	{#snippet item(product)}{product.name}{/snippet}
</DataView>
```

**Example: Only the items in view**

```svelte
<script>
	import { createVirtualizer } from '@tosic/uikit-svelte/virtual';

	const virtualizer = createVirtualizer({
		estimateSize: (index, layout) => (layout === 'grid' ? 240 : 64)
	});
</script>

<DataView
	collection={products}
	{virtualizer}
	listProps={{ 'aria-label': 'Products', style: 'height: 30rem' }}
>
	{#snippet item(product)}{product.name}{/snippet}
</DataView>
```

**Props:** `DataViewProps`

### createVirtualizer

Creates a virtualizer for a DataView, backed by TanStack Virtual. One virtualizer serves one view
at a time, in both of its layouts.

Needs the package `@tanstack/svelte-virtual` (version 3), an optional peer dependency: install it in
the app. Only `@tosic/uikit-svelte/virtual` uses it.

```ts
function createVirtualizer(options: VirtualizerOptions): DataViewVirtualizer;
```

**Parameters**

- `options` - The size estimate, and when and how much to virtualize.

**Returns:** The virtualizer to pass to the view.

**Example**

```svelte
const virtualizer = createVirtualizer({
	estimateSize: (index, layout) => (layout === 'grid' ? 240 : 64)
});
```

### skeleton

Replaces an element's content with a loading skeleton while it is attached.

It marks text and replaced elements (inputs, images, media and so on) inside the root with
`data-ui-skeleton-text` and `data-ui-skeleton-block` for the theme to paint, sets
`data-ui-skeleton-root` and `data-ui-skeleton-animation` on the root, and by default sets
`aria-busy` and `inert`. Cleanup (or the promise settling, see below) removes everything it
added and restores the previous attribute values, so the content shows again unchanged. What
the app set itself stays the app's: on a root that is already busy or inert, the skeleton neither
sets nor restores that attribute, so the app may clear it while loading.

Pass a promise, either as `options.promise` or as the first argument of the second overload, to
remove the skeleton automatically one task after it settles; rejection counts as settled too.
Otherwise remove it by unmounting the element or re-running the attachment, typically by
attaching it conditionally while loading.

Use `expectedCount` with a `placeholderTemplate` (or a direct `template[data-ui-skeleton-template]`)
to generate placeholder rows before data exists. With `secure: true` the original children are
detached from the DOM so sensitive content is not readable while loading; it requires a
container root (not inputs, images, media, iframes, svg and similar) and throws otherwise.

```ts
function skeleton(options?: SkeletonOptions | undefined): Attachment<HTMLElement>;
function skeleton(
	promise: PromiseLike<unknown>,
	options?: SkeletonPromiseOptions | undefined
): Attachment<HTMLElement>;
```

**Example**

```svelte
<ul {@attach skeleton({ expectedCount: 5, placeholderHeight: '3rem' })}>...</ul>
```

### VirtualizerOptions

Options of `createVirtualizer`.

| Option           | Type                                                | Default | Description                                                                                                                                                                   |
| ---------------- | --------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `estimateSize`   | `(index: number, layout: DataViewLayout) => number` |         | The expected height in pixels of a row that has not been measured yet: an item in a list, a whole row of items in a grid, where `index` counts rows.                          |
| `overscan?`      | `number`                                            | `1`     | How many rows to render beyond each edge of the visible range. Whatever it is, the rows next to the one holding focus are rendered, so Tab and Shift+Tab reach every item.    |
| `initialRect?`   | `{ width: number; height: number }`                 |         | The size of the list assumed until it is mounted. With it the server renders the first range; without it the server renders every item and virtualization starts after mount. |
| `initialOffset?` | `number \| (() => number)`                          | `0`     | The scroll position in pixels a view starts at, unless its list is already scrolled.                                                                                          |
| `threshold?`     | `number`                                            | `200`   | A view virtualizes when it holds more loaded items than this. A non-negative integer.                                                                                         |

### DataViewLayout

How a `DataView` lays its items out: one per line, or wrapped into a grid.

```ts
type DataViewLayout = 'list' | 'grid';
```

### DataViewVirtualizer

Limits what a DataView renders to the part in view. Create one with `createVirtualizer` from
`@tosic/uikit-svelte/virtual`.

| Member            | Type                                                                        | Default | Description                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `threshold`       | `number`                                                                    |         | The view virtualizes when it holds more loaded items than this.                                                                                                |
| `hasInitialRange` | `boolean`                                                                   |         | Whether a range is known without a browser, so the server can render it.                                                                                       |
| `bind`            | `(layout: DataViewLayout, rows: VirtualRows) => DataViewVirtualizerBinding` |         | Connects the virtualizer to a view until the binding is destroyed. Sizes belong to one layout, so destroy the binding and bind again when the layout switches. |

### VirtualRows

The rows a `DataViewVirtualizerBinding` virtualizes.

| Member         | Type                       | Default | Description                                                                                                                                                                                                                                     |
| -------------- | -------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keys`         | `readonly CollectionKey[]` |         | The unique key of every loaded row, in order: the item keys in a list, the key of each row's first item in a grid. Pass a new array when the rows change, and the same one when they do not: the layout is only computed again for a new array. |
| `pinnedIndex?` | `number`                   |         | Index of a row to keep rendered wherever the range is, such as the one holding focus. The rows next to it are kept too, so focus can move on to them by keyboard.                                                                               |

### DataViewVirtualizerBinding

A live connection between a virtualizer and one rendered list or grid.

| Member    | Type                                         | Default | Description                                                                                                                                                                                       |
| --------- | -------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `window`  | `Readable<VirtualWindow>`                    |         | The rows to render and the spacers around them.                                                                                                                                                   |
| `root`    | `Attachment<HTMLElement>`                    |         | Attach to the scrolling list element. The window is up to date when it returns, so attaching right after `bind` gives the first range before anything renders.                                    |
| `measure` | `(index: number) => Attachment<HTMLElement>` |         | Measures the row at an index. Attach to the list item, or to every item of a grid row: the row is as tall as its tallest item. The same attachment is returned for an index while it is attached. |
| `update`  | `(rows: VirtualRows) => void`                |         | Replaces the rows or the pinned row. Measured sizes are kept by key.                                                                                                                              |
| `destroy` | `() => void`                                 |         | Releases every listener and observer and frees the virtualizer. Safe to call again.                                                                                                               |

### VirtualWindow

The rendered slice of a virtual collection and the spacers that stand in for the rest.

| Member         | Type                     | Default | Description                                                                                                                     |
| -------------- | ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `readonly VirtualItem[]` |         | Rows to render, in index order. A pinned row may sit apart from the rest.                                                       |
| `totalSize`    | `number`                 |         | Size of all rows together, gaps included.                                                                                       |
| `hasBefore`    | `boolean`                |         | Whether rows are omitted before the first rendered row, so a spacer stands in for them.                                         |
| `before`       | `number`                 |         | Size of the spacer before the first rendered row; the spacer is there even at zero.                                             |
| `between`      | `number`                 |         | Size of the spacer between a pinned row and the range next to it; there is one wherever `betweenAfter` is not -1, even at zero. |
| `betweenAfter` | `number`                 |         | Position in `items` after which the `between` spacer goes, or -1 when there is none.                                            |
| `hasAfter`     | `boolean`                |         | Whether rows are omitted after the last rendered row, so a spacer stands in for them.                                           |
| `after`        | `number`                 |         | Size of the spacer after the last rendered row; the spacer is there even at zero.                                               |

### VirtualItem

One virtualized row with its position along the scroll axis: an item in a list, a row in a grid.

| Member  | Type            | Default | Description                                                         |
| ------- | --------------- | ------- | ------------------------------------------------------------------- |
| `key`   | `CollectionKey` |         | Stable key of the row.                                              |
| `index` | `number`        |         | Index of the row among all loaded rows.                             |
| `start` | `number`        |         | Offset of the row's start from the start of the scrollable content. |
| `end`   | `number`        |         | Offset of the row's end from the start of the scrollable content.   |
| `size`  | `number`        |         | Measured or estimated size of the row.                              |

### SkeletonOptions

Options for `skeleton`.

| Option                 | Type                   | Default     | Description                                                                                    |
| ---------------------- | ---------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `animation?`           | `SkeletonAnimation`    | `'wave'`    | Skeleton motion treatment.                                                                     |
| `promise?`             | `PromiseLike<unknown>` |             | Automatically removes skeleton state after this promise settles.                               |
| `secure?`              | `boolean`              | `false`     | Physically detaches original descendants from the live DOM while active.                       |
| `targets?`             | `string`               |             | Additional elements to paint as complete skeleton blocks.                                      |
| `exclude?`             | `string`               |             | Subtrees excluded from automatic and explicit skeleton paint.                                  |
| `observe?`             | `boolean`              | `true`      | Watches DOM updates under the root and skeletonizes new content.                               |
| `expectedCount?`       | `number`               |             | Keeps this many direct items in the placeholder target while loading.                          |
| `replaceExisting?`     | `boolean`              | `false`     | Keeps existing items mounted but replaces them visually with generated placeholders.           |
| `placeholderTarget?`   | `string`               |             | Descendant collection that receives generated placeholders. Defaults to the attached root.     |
| `placeholderTemplate?` | `string`               |             | Template used for generated items. Defaults to a direct `template[data-ui-skeleton-template]`. |
| `placeholderHeight?`   | `SkeletonLength`       | `'2.75rem'` | Reserved block size for generated rows. Match the loaded item size for seamless reveal.        |
| `inert?`               | `boolean`              | `true`      | Removes the loading subtree from interaction and sequential focus.                             |
| `busy?`                | `boolean`              | `true`      | Sets aria-busy while the attachment is active.                                                 |
| `disabled?`            | `boolean`              | `false`     | Skips the attachment when true, leaving the content untouched. Read when the element mounts.   |

### SkeletonAnimation

Motion of the loading placeholder: a pulsing fade, a sweeping highlight, or none.

```ts
type SkeletonAnimation = 'pulse' | 'wave' | 'none';
```

### SkeletonLength

A CSS length: a number of pixels or any CSS length string such as `'2rem'`.

```ts
type SkeletonLength = number | string;
```

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

### SkeletonPromiseOptions

Options for the `skeleton(promise, options)` form: every `SkeletonOptions` field except `promise`.

| Option                 | Type                | Default     | Description                                                                                    |
| ---------------------- | ------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `animation?`           | `SkeletonAnimation` | `'wave'`    | Skeleton motion treatment.                                                                     |
| `secure?`              | `boolean`           | `false`     | Physically detaches original descendants from the live DOM while active.                       |
| `targets?`             | `string`            |             | Additional elements to paint as complete skeleton blocks.                                      |
| `exclude?`             | `string`            |             | Subtrees excluded from automatic and explicit skeleton paint.                                  |
| `observe?`             | `boolean`           | `true`      | Watches DOM updates under the root and skeletonizes new content.                               |
| `expectedCount?`       | `number`            |             | Keeps this many direct items in the placeholder target while loading.                          |
| `replaceExisting?`     | `boolean`           | `false`     | Keeps existing items mounted but replaces them visually with generated placeholders.           |
| `placeholderTarget?`   | `string`            |             | Descendant collection that receives generated placeholders. Defaults to the attached root.     |
| `placeholderTemplate?` | `string`            |             | Template used for generated items. Defaults to a direct `template[data-ui-skeleton-template]`. |
| `placeholderHeight?`   | `SkeletonLength`    | `'2.75rem'` | Reserved block size for generated rows. Match the loaded item size for seamless reveal.        |
| `inert?`               | `boolean`           | `true`      | Removes the loading subtree from interaction and sequential focus.                             |
| `busy?`                | `boolean`           | `true`      | Sets aria-busy while the attachment is active.                                                 |
| `disabled?`            | `boolean`           | `false`     | Skips the attachment when true, leaving the content untouched. Read when the element mounts.   |

### DataViewReorderEvent<Item>

Passed to `onreorder` when an item is moved.

| Member   | Type                           | Default | Description                                                                     |
| -------- | ------------------------------ | ------- | ------------------------------------------------------------------------------- |
| `item`   | `Item`                         |         | The item that moved.                                                            |
| `intent` | `ReorderIntent<CollectionKey>` |         | The move, with the key of the item and its old and new index on the shown page. |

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

### DataViewProps<Item>

Props of `DataView`. It takes either a `collection` or `items` with a `key`, an `item`
snippet and a `listProps` name. `class` and every other attribute go to the root `<div>`.

| Member            | Type                                                                                                                 | Default  | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `listProps`       | `Omit< HTMLAttributes<HTMLDivElement>, 'children' \| 'role' \| 'aria-label' \| 'aria-labelledby' > & AccessibleName` |          | Attributes of the `role="list"` element, with its required accessible name.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `layout?`         | `DataViewLayout`                                                                                                     | `'list'` | The layout in use. Bindable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `toggle?`         | `boolean`                                                                                                            | `false`  | Shows the layout toggle, a ToggleGroup that cannot be emptied.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `onlayoutchange?` | `(change: DataViewLayoutChange) => void`                                                                             |          | Called when a person switches the layout with the toggle, not when the app sets `layout`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `reorderable?`    | `boolean \| DataViewReorderOptions`                                                                                  | `false`  | Lets items be moved by drag or keyboard, as `data-reorderable`. It works with plain `items` too, because the view makes its own collection from them. It is off while the query is sorted, while anything loads or while an earlier move is being stored. Every item is rendered, also with a `virtualizer`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `onreorder?`      | `(event: DataViewReorderEvent<Item>) => void \| Promise<unknown>`                                                    |          | Called to store a move, which already shows. A throw or rejection undoes the move.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `onreordererror?` | `(error: unknown, event: DataViewReorderEvent<Item>) => void`                                                        |          | Called with the error when `onreorder` throws or rejects and the move was rolled back. An error it does not receive goes to `reportError`, so the window gets an `error` event: a failed `onreorder` without this callback, an error this callback throws itself, and a move that the collection refuses.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `virtualizer?`    | `DataViewVirtualizer`                                                                                                |          | Renders only the items in view, once the view holds more loaded items than the virtualizer's `threshold`. Create it with `createVirtualizer` from `@tosic/uikit-svelte/virtual`, one per view; it serves both layouts. The list then scrolls, so the app or the theme must give it a height, for example through `listProps`; a list without one grows to show every item. Give it `tabindex: 0` there too when its items hold nothing that takes focus, so that the keyboard can scroll it in every browser. A `reorderable` view renders every item. On the server, and until the view is mounted, every item is rendered, unless the virtualizer has an `initialRect`: then the first range is. The number of columns of a grid is not known before it is mounted, so that range counts every item as a row of its own. Make the height of `initialRect` as many times larger as there are columns to fill the view. |
| `selection?`      | `boolean`                                                                                                            | `false`  | Adds a checkbox to every item and a select-all checkbox, outside the list, that selects the items of the shown page and shows none, some or all of them. With a `collection` it must have been created with the `selection` option, otherwise the view throws `CollectionError` `selection-unavailable`. With plain `items` use `selected`, `selectable` and `onselectionchange`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `labels?`         | `Partial<DataViewLabels>`                                                                                            |          | The texts of the view's parts. A partial set is merged over the English defaults.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `placeholder`, `onselectionchange`.

Takes exactly one alternative of `DataDrivenAuthoring<DataViewSourceProps<Item>, DataViewTemplates<Item>>`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### DataViewSourceProps<Item>

The ways `DataView` gets its items: a collection, or plain items with their key.

Exactly one of these alternatives applies.

**Alternative 1**

| Member               | Type                         | Default | Description                                                                                     |
| -------------------- | ---------------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `collection`         | `Collection<Item, any, any>` |         | The collection to show. Its page and status are read, and its order written, through the model. |
| `items?`             | `never`                      |         | Not available with a collection.                                                                |
| `key?`               | `never`                      |         | Not available with a collection: the collection owns the item keys.                             |
| `selected?`          | `never`                      |         | Not available with a collection: create it with a `selection` option instead.                   |
| `selectable?`        | `never`                      |         | Not available with a collection: create it with a `selection` option instead.                   |
| `onselectionchange?` | `never`                      |         | Not available with a collection: create it with a `selection` option instead.                   |

**Alternative 2**

| Member               | Type                                                                  | Default        | Description                                                                                                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection?`        | `never`                                                               |                | Not available with plain items.                                                                                                                                                                                             |
| `items`              | `readonly Item[]`                                                     |                | The items, in order.                                                                                                                                                                                                        |
| `key`                | `(item: Item, index: number) => CollectionKey`                        |                | Reads the unique key of an item.                                                                                                                                                                                            |
| `selected?`          | `ReadonlySet<CollectionKey>`                                          | `an empty set` | The selected keys, with `selection`. Bindable: the view writes a new set when the user changes the selection, and shows the keys it holds. Keys of items that are not in `items` stay.                                      |
| `selectable?`        | `(item: Item) => boolean \| string`                                   |                | Tells whether an item can be selected: `true`, or `false` or the reason it cannot, which names its disabled checkbox. Without it every item can. An item that stops being selectable stays selected until it is deselected. |
| `onselectionchange?` | `(next: ReadonlySet<CollectionKey>, change: SelectionChange) => void` |                | Called with the new keys and what changed, after the user changes the selection and `selected` was written, but not when nothing would change.                                                                              |

### DataViewTemplates<Item>

Snippets and callbacks that customise a `DataView`'s presentation, not its structure.
The `item` snippet is required.

| Member            | Type                                                                                          | Default       | Description                                                                                                                                                                                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item`            | `Snippet<[item: Item, context: DataViewItemContext]>`                                         |               | Renders the content of one item, in either layout.                                                                                                                                                                                                                                                                  |
| `empty?`          | `Snippet<[context: DataViewEmptyContext]>`                                                    |               | Renders the content of the empty item. It replaces `labels.empty`.                                                                                                                                                                                                                                                  |
| `placeholder?`    | `Snippet`                                                                                     |               | Renders a skeleton placeholder, emitted as `<template data-ui-skeleton-template>` inside the list. It shows nothing by itself: it appears, copied once per expected item, only while `skeleton()` is attached to the list through `listProps`. It must render exactly one root element, or the skeleton ignores it. |
| `itemAttributes?` | `( item: Item, context: DataViewItemContext ) => HTMLAttributes<HTMLDivElement> \| undefined` |               | Returns attributes for the item's native element. The view's own attributes win.                                                                                                                                                                                                                                    |
| `itemLabel?`      | `(item: Item) => string`                                                                      | `String(key)` | The name of an item for its reorder handle and its checkbox.                                                                                                                                                                                                                                                        |

### DataViewItemContext

What a `DataView` tells about an item to its snippets and `itemAttributes`.

| Member     | Type             | Default | Description                                                                                                                                 |
| ---------- | ---------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`      | `CollectionKey`  |         | The key of the item.                                                                                                                        |
| `index`    | `number`         |         | The zero-based position of the item on the shown page.                                                                                      |
| `count`    | `number`         |         | The number of items in the whole collection, counting other pages.                                                                          |
| `layout`   | `DataViewLayout` |         | The layout the item is rendered in.                                                                                                         |
| `selected` | `boolean`        |         | Whether the item is selected. Always `false` without `selection`.                                                                           |
| `disabled` | `boolean`        |         | Whether the item cannot be selected, because `selectable` or the collection's `selectable` rejected it. Always `false` without `selection`. |

### DataViewEmptyContext

What a `DataView` tells about itself to its `empty` snippet.

| Member   | Type             | Default | Description        |
| -------- | ---------------- | ------- | ------------------ |
| `layout` | `DataViewLayout` |         | The layout in use. |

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

### DataViewLayoutChange

Passed to `onlayoutchange` when the layout switches.

| Member           | Type             | Default | Description              |
| ---------------- | ---------------- | ------- | ------------------------ |
| `layout`         | `DataViewLayout` |         | The layout now shown.    |
| `previousLayout` | `DataViewLayout` |         | The layout shown before. |

### DataViewReorderOptions

Options of `reorderable`.

| Option     | Type                 | Default    | Description                                                                                                                                            |
| ---------- | -------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pointer?` | `'handle' \| 'item'` | `'handle'` | Where a mouse or pen drag starts: on the handle only, or anywhere on the item. The keyboard always moves items through their handle, whatever this is. |

### DataViewLabels

The texts and accessible names of a DataView's parts. A partial set is merged over the English
defaults.

| Member            | Type                                       | Default                                                                                | Description                                                                                                                                                                                                              |
| ----------------- | ------------------------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `toggle`          | `string`                                   | `'Layout'`                                                                             | The accessible name of the layout toggle.                                                                                                                                                                                |
| `list`            | `string`                                   | `'List'`                                                                               | The name of the list option of the toggle.                                                                                                                                                                               |
| `grid`            | `string`                                   | `'Grid'`                                                                               | The name of the grid option of the toggle.                                                                                                                                                                               |
| `empty`           | `string`                                   | `'No results'`                                                                         | The text of the empty item shown when there are no items.                                                                                                                                                                |
| `reorder`         | `(name: string) => string`                 | `'Reorder Item 7' for an item named Item 7`                                            | The accessible name of an item's reorder handle, given the item's name from `itemLabel`.                                                                                                                                 |
| `selectAll`       | `string`                                   | `'Select all items'`                                                                   | The accessible name of the select-all checkbox, which selects the items of the shown page.                                                                                                                               |
| `selectItem`      | `(name: string) => string`                 | `'Select Item 7' for an item named Item 7`                                             | The accessible name of an item's checkbox, given the item's name from `itemLabel`.                                                                                                                                       |
| `unavailableItem` | `(name: string, reason: string) => string` | `'Item 7 cannot be selected: Locked' for an item named Item 7 and the reason 'Locked'` | The accessible name of the disabled checkbox of an item that cannot be selected, given the item's name and the reason `selectable` returned. An item that cannot be selected and has no reason is named by `selectItem`. |

## Examples

### List

```svelte
<script lang="ts">
	import { DataView } from '@tosic/uikit-svelte/data-view';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
</script>

<div class="frame">
	<DataView items={catalog} {key} listProps={{ 'aria-label': 'Products' }}>
		{#snippet item(product)}
			<strong>{product.name}</strong>
			<p>{product.summary}</p>
		{/snippet}
	</DataView>
</div>
```

### Grid

```svelte
<script lang="ts">
	import { DataView } from '@tosic/uikit-svelte/data-view';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
</script>

<div class="frame">
	<DataView items={catalog} {key} layout="grid" listProps={{ 'aria-label': 'Products' }}>
		{#snippet item(product)}
			<strong>{product.name}</strong>
			<p>{product.summary}</p>
		{/snippet}
	</DataView>
</div>
```

### Layout toggle

```svelte
<script lang="ts">
	import { DataView, type DataViewLayout } from '@tosic/uikit-svelte/data-view';
	import { createCollection, localSource } from '@tosic/uikit-svelte/collection';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	let layout = $state<DataViewLayout>('list');
	let changes = $state('no switch yet');
	const local = createCollection({ key, source: localSource(() => catalog), pageSize: 6 });
</script>

<div class="frame">
	<DataView
		collection={local}
		bind:layout
		toggle
		listProps={{ 'aria-label': 'Products' }}
		onlayoutchange={({ layout, previousLayout }) => (changes = `${previousLayout} to ${layout}`)}
	>
		{#snippet item(product, context)}
			<strong>{product.name}</strong>
			{#if context.layout === 'list'}<p>{product.summary}</p>{/if}
		{/snippet}
	</DataView>
	<p>layout: {layout}, last switch: {changes}</p>
</div>
```

### Async loading

```svelte
<script lang="ts">
	import { DataView } from '@tosic/uikit-svelte/data-view';
	import { Button } from '@tosic/uikit-svelte/button';
	import { createCollection } from '@tosic/uikit-svelte/collection';

	import { skeleton } from '@tosic/uikit-svelte/attachments';
	import { createAttachmentKey } from 'svelte/attachments';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	const remote = createCollection({
		key,
		source: async (query, signal) => {
			await delay(1500);
			signal.throwIfAborted();

			return { items: catalog, total: catalog.length };
		},
		pageSize: 6
	});
	const pending = $derived(remote.status === 'loading');
</script>

<div class="frame">
	<DataView
		collection={remote}
		toggle
		listProps={{
			'aria-label': 'Products from the server',
			[createAttachmentKey()]: pending
				? skeleton({ expectedCount: 6, placeholderHeight: '4.5rem' })
				: undefined
		}}
	>
		{#snippet placeholder()}
			<div>
				<strong>Loading a product</strong>
				<p>Loading a summary</p>
			</div>
		{/snippet}
		{#snippet item(product)}
			<strong>{product.name}</strong>
			<p>{product.summary}</p>
		{/snippet}
	</DataView>
	<div class="row">
		<Button label="Reload" variant="secondary" onclick={() => remote.refresh()} />
		<span>status: {remote.status}</span>
	</div>
</div>
```

### Empty

```svelte
<script lang="ts">
	import { DataView } from '@tosic/uikit-svelte/data-view';

	type Product = { id: number; name: string; summary: string };
	const key = (product: Product) => product.id;
</script>

<div class="frame">
	<DataView items={[] as Product[]} {key} listProps={{ 'aria-label': 'Products' }}>
		{#snippet item(product)}{product.name}{/snippet}
	</DataView>
	<DataView
		items={[] as Product[]}
		{key}
		layout="grid"
		listProps={{ 'aria-label': 'Archived products' }}
	>
		{#snippet item(product)}{product.name}{/snippet}
		{#snippet empty({ layout })}Nothing archived. Shown as a {layout}.{/snippet}
	</DataView>
</div>
```

### Reorder in a list

```svelte
<script lang="ts">
	import { DataView, type DataViewReorderEvent } from '@tosic/uikit-svelte/data-view';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	let failing = $state(false);
	let message = $state('');
	let listOrder = $state(catalog);
	function movedBy(order: Product[], { intent }: DataViewReorderEvent<Product>): Product[] {
		const next = order.filter((product) => product.id !== intent.activeId);

		next.splice(intent.toIndex, 0, order[intent.fromIndex]);

		return next;
	}
	async function store(apply: () => void): Promise<void> {
		message = '';
		await delay(400);

		if (failing) throw new Error('The server refused the new order.');

		apply();
	}
	const fail = (error: unknown) => (message = `Order not saved, restored: ${String(error)}`);
</script>

<div class="frame">
	<label class="row">
		<input type="checkbox" bind:checked={failing} /> The store fails
	</label>
	<DataView
		items={listOrder}
		{key}
		reorderable
		listProps={{ 'aria-label': 'Products in order' }}
		itemLabel={(product) => product.name}
		onreorder={(event) => store(() => (listOrder = movedBy(listOrder, event)))}
		onreordererror={fail}
	>
		{#snippet item(product)}{product.name}{/snippet}
	</DataView>
	<p role="alert">{message}</p>
	<p>order: {listOrder.map((product) => product.name).join(', ')}</p>
</div>
```

### Reorder in a grid

```svelte
<script lang="ts">
	import { DataView, type DataViewReorderEvent } from '@tosic/uikit-svelte/data-view';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	let gridOrder = $state(catalog);
	function movedBy(order: Product[], { intent }: DataViewReorderEvent<Product>): Product[] {
		const next = order.filter((product) => product.id !== intent.activeId);

		next.splice(intent.toIndex, 0, order[intent.fromIndex]);

		return next;
	}
</script>

<div class="frame">
	<DataView
		items={gridOrder}
		{key}
		layout="grid"
		reorderable={{ pointer: 'item' }}
		listProps={{ 'aria-label': 'Products in order' }}
		itemLabel={(product) => product.name}
		onreorder={(event) => void (gridOrder = movedBy(gridOrder, event))}
	>
		{#snippet item(product)}{product.name}{/snippet}
	</DataView>
	<p>order: {gridOrder.map((product) => product.name).join(', ')}</p>
</div>
```

### Selection

```svelte
<script lang="ts">
	import { DataView, type DataViewLayout } from '@tosic/uikit-svelte/data-view';
	import {
		createCollection,
		localSource,
		type CollectionKey
	} from '@tosic/uikit-svelte/collection';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	let layout = $state<DataViewLayout>('list');
	let chosen = $state<ReadonlySet<CollectionKey>>(new Set());
	const picking = createCollection({
		key,
		source: localSource(() => catalog),
		pageSize: 6,
		selection: {
			selectable: (product) => (product.id === 3 ? 'Out of stock' : true),
			onchange: (next) => (chosen = next)
		}
	});
</script>

<div class="frame">
	<DataView
		collection={picking}
		bind:layout
		toggle
		selection
		listProps={{ 'aria-label': 'Products' }}
		itemLabel={(product) => product.name}
	>
		{#snippet item(product, context)}
			<strong>{product.name}</strong>
			{#if context.layout === 'list'}<p>{product.summary}</p>{/if}
		{/snippet}
	</DataView>
	<p>
		{chosen.size} selected in the {layout}. The kettle cannot be selected. Shift+click, or
		Shift+Space on a focused checkbox, selects the items from the last one toggled.
	</p>
</div>
```

### Selection with reorder

```svelte
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-svelte/collection';
	import { DataView, type DataViewReorderEvent } from '@tosic/uikit-svelte/data-view';

	type Product = { id: number; name: string; summary: string };
	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	let ordered = $state<ReadonlySet<CollectionKey>>(new Set());
	let selectionOrder = $state(catalog);
	function movedBy(order: Product[], { intent }: DataViewReorderEvent<Product>): Product[] {
		const next = order.filter((product) => product.id !== intent.activeId);

		next.splice(intent.toIndex, 0, order[intent.fromIndex]);

		return next;
	}
</script>

<div class="frame">
	<DataView
		items={selectionOrder}
		{key}
		reorderable
		selection
		bind:selected={ordered}
		listProps={{ 'aria-label': 'Products in order' }}
		itemLabel={(product) => product.name}
		onreorder={(event) => void (selectionOrder = movedBy(selectionOrder, event))}
	>
		{#snippet item(product)}{product.name}{/snippet}
	</DataView>
	<p>
		{ordered.size} selected. The handle moves an item and the checkbox selects it; the selection follows
		the item. Shift+click selects a range.
	</p>
</div>
```

### Virtual list

```svelte
<script lang="ts">
	import { DataView } from '@tosic/uikit-svelte/data-view';
	import { Button } from '@tosic/uikit-svelte/button';
	import { createVirtualizer } from '@tosic/uikit-svelte/virtual';

	type Product = { id: number; name: string; summary: string };
	const key = (product: Product) => product.id;
	const notes = [
		'Short.',
		'A little longer, to take two lines in a narrow view.',
		'A long note that keeps going so that this item is taller than most of the others around it.',
		'Another short one.'
	];
	const many: Product[] = Array.from({ length: 2000 }, (_, index) => ({
		id: index + 1,
		name: `Product ${index + 1}`,
		summary: notes[index % notes.length]
	}));
	const listVirtualizer = createVirtualizer({ estimateSize: () => 96 });
</script>

<div class="frame">
	<DataView
		items={many}
		{key}
		virtualizer={listVirtualizer}
		listProps={{ 'aria-label': 'Many products' }}
	>
		{#snippet item(product)}
			<strong>{product.name}</strong>
			<p>{product.summary}</p>
			<Button label="Open" variant="secondary" />
		{/snippet}
	</DataView>
	<p>2,000 items of different heights. Focus a button and scroll: its item stays rendered.</p>
</div>
```

### Virtual grid

```svelte
<script lang="ts">
	import { DataView } from '@tosic/uikit-svelte/data-view';
	import { createVirtualizer } from '@tosic/uikit-svelte/virtual';

	type Product = { id: number; name: string; summary: string };
	const key = (product: Product) => product.id;
	const notes = [
		'Short.',
		'A little longer, to take two lines in a narrow view.',
		'A long note that keeps going so that this item is taller than most of the others around it.',
		'Another short one.'
	];
	const many: Product[] = Array.from({ length: 2000 }, (_, index) => ({
		id: index + 1,
		name: `Product ${index + 1}`,
		summary: notes[index % notes.length]
	}));
	const gridVirtualizer = createVirtualizer({ estimateSize: () => 96 });
</script>

<div class="frame">
	<DataView
		items={many}
		{key}
		layout="grid"
		virtualizer={gridVirtualizer}
		listProps={{ 'aria-label': 'Many products', tabindex: 0 }}
	>
		{#snippet item(product)}
			<strong>{product.name}</strong>
			<p>{product.summary}</p>
		{/snippet}
	</DataView>
	<p>The list takes focus, so the arrow keys scroll it.</p>
</div>
```

### Virtual layout toggle

```svelte
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-svelte/collection';
	import { DataView, type DataViewLayout } from '@tosic/uikit-svelte/data-view';
	import { createVirtualizer } from '@tosic/uikit-svelte/virtual';

	type Product = { id: number; name: string; summary: string };
	const key = (product: Product) => product.id;
	const notes = [
		'Short.',
		'A little longer, to take two lines in a narrow view.',
		'A long note that keeps going so that this item is taller than most of the others around it.',
		'Another short one.'
	];
	const many: Product[] = Array.from({ length: 2000 }, (_, index) => ({
		id: index + 1,
		name: `Product ${index + 1}`,
		summary: notes[index % notes.length]
	}));
	const switchVirtualizer = createVirtualizer({
		estimateSize: (index, layout) => (layout === 'grid' ? 96 : 112)
	});
	let virtualLayout = $state<DataViewLayout>('list');
	let virtualChosen = $state<ReadonlySet<CollectionKey>>(new Set());
</script>

<div class="frame">
	<DataView
		items={many}
		{key}
		bind:layout={virtualLayout}
		toggle
		selection
		bind:selected={virtualChosen}
		virtualizer={switchVirtualizer}
		listProps={{ 'aria-label': 'Many products' }}
		itemLabel={(product) => product.name}
	>
		{#snippet item(product, context)}
			<strong>{product.name}</strong>
			{#if context.layout === 'list'}<p>{product.summary}</p>{/if}
		{/snippet}
	</DataView>
	<p>
		{virtualChosen.size} selected in the {virtualLayout}. One virtualizer serves both layouts.
	</p>
</div>
```
