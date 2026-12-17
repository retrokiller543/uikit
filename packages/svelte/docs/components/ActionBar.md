# ActionBar

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/action-bar`, `@tosic/uikit-svelte/toolbar`, `@tosic/uikit-svelte`.

## API

### ActionBar

A labelled bar of actions, usually a Toolbar, that sticks to the end of a scrolling view or floats
over it, and tells that view how much room to keep free. It is a `role="region"` and needs an
accessible name, `aria-label` or `aria-labelledby`; it has no keyboard behaviour of its own.

`placement="sticky"` keeps the bar at the end of its scroll container, in the flow: put it last
inside the scroller. `placement="overlay"` lays it over the end of the view and must not scroll
with it, so put the bar beside the scroller in a wrapper that does not scroll and pass the
scroller as `host`. The bar marks that wrapper `data-ui-action-bar-anchor`, which is positioned
for it. Either works without a theme.

The bar measures its own block size and writes it as `--ui-action-bar-size` on its host: the
element passed as `host`, else its parent. The host gets `data-ui-action-bar-host`, and for an
overlay bar the structural CSS pads the end of the host and its `scroll-padding-block-end` by that
size, so the last row is never hidden under the bar. A sticky bar is in the flow and needs no
reserved room. The variable and the markers go away when the bar unmounts.

`visible` shows and hides the bar; a hidden bar is removed unless `keepSpace` is set, which keeps
it rendered, `inert` and `aria-hidden`, with its room still reserved so the view does not jump.

The consumer's `class` and every other attribute go to the root. A theme styles `[data-ui-action-bar]`
with `data-placement` and `data-visible`, and adds its own inset and safe-area offset.

**Example**

```svelte
<script lang="ts">
	import { ActionBar } from '@tosic/uikit-svelte/action-bar';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';
</script>

<div class="frame">
	<div class="rows" bind:this={rows} style="overflow: auto; block-size: 20rem">
		{#each items as item (item.id)}<p>{item.name}</p>{/each}
	</div>
	<ActionBar
		aria-label="Selection actions"
		placement="overlay"
		host={rows}
		visible={selected.length > 0}
	>
		<Toolbar aria-label="Selection" items={actions} onselect={({ id }) => run(id)} />
	</ActionBar>
</div>
```

**Props:** `ActionBarProps`

### Toolbar

A row or column of command buttons rendered from `items`, with one tab stop: a `role="toolbar"`
holding one kit Button per visible item. The required accessible name is `aria-label` or
`aria-labelledby`. Item ids may be strings or numbers and must be non-empty, not `NaN` and unique; Toolbar
throws otherwise. Toolbar owns the rendering, the roving focus and the dispatch; the consumer owns
what a command does and any pending state.

Exactly one enabled, visible item is in the tab order. Arrow keys move along `orientation` and
wrap (horizontal arrows are swapped in a right-to-left context), Home and End go to the ends. A
`disabled`, `hidden` or `loading` item is skipped by the keys and never runs; a `loading` item that already has focus keeps it. The tab stop stays on the same
id when `items` changes; when the item that held focus goes away, focus moves to the nearest
item, and an update while focus is elsewhere never takes it.

`onselect` receives `{ id, item, event }` with the original click, which Enter and Space also
produce. What it throws, or the promise it returns rejects with, goes to `onselecterror(error,
{ id, item })` and nothing else breaks. Without `onselecterror` the error is
reported to the window's `error` event (`reportError`), never swallowed. The `item` snippet renders an item's content inside its
button and receives the item and `{ active, disabled, index, count, loading }`. Variant and size
of the buttons are left to the theme.

The consumer's `class` and every other attribute go to the root. The component ships structural
CSS only: the direction of the row. A theme styles `[data-ui-toolbar]` with `data-orientation`;
the items are Buttons, styled as `[data-ui-toolbar] [data-ui-button]`.

**Example**

```svelte
<script lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';
</script>

<Toolbar
	aria-label="Transaction actions"
	items={[
		{ id: 'add', label: 'Add' },
		{ id: 'export', label: 'Export', disabled: !canExport }
	]}
	onselect={({ id }) => run(id)}
	onselecterror={(error, { id }) => report(id, error)}
/>
```

**Props:** `ToolbarProps`

### ActionBarProps

Props of `ActionBar`: an accessible name is required. `class` and every other attribute go
to the bar's root element.

| Member       | Type                  | Default                    | Description                                                                                                                                                                                                                                    |
| ------------ | --------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placement?` | `ActionBarPlacement`  | `'sticky'`                 | `sticky` keeps the bar at the end of its scroll container, in the flow. `overlay` lays it over the end of a view that does not scroll with it, so the bar sits beside the scroller, which is the `host`, and the host reserves the bar's room. |
| `host?`      | `HTMLElement \| null` | `the bar's parent element` | The element that scrolls and keeps room free for the bar: it gets `--ui-action-bar-size` and `data-ui-action-bar-host`.                                                                                                                        |
| `visible?`   | `boolean`             | `true`                     | Shows the bar. Without `keepSpace` a hidden bar is removed from the markup.                                                                                                                                                                    |
| `keepSpace?` | `boolean`             | `false`                    | Keeps a hidden bar rendered, inert and `aria-hidden`, so the room it takes stays reserved and the view does not jump.                                                                                                                          |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `role`, `aria-label`, `aria-labelledby`.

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

### ActionBarPlacement

How the bar sits in its scroll container: stuck to its end in the flow, or laid over it.

```ts
type ActionBarPlacement = 'sticky' | 'overlay';
```

### ToolbarProps<Item extends ToolbarItem = ToolbarItem>

Props of `Toolbar`: `items` is the data and an accessible name is required. `class` and
every other attribute go to the root element.

| Member           | Type                                                                          | Default        | Description                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `orientation?`   | `ToolbarOrientation`                                                          | `'horizontal'` | The axis of the items, which decides the arrow keys.                                                                                  |
| `onselect?`      | `(event: ToolbarSelectEvent<NoInfer<Item>>) => void \| Promise<void>`         |                | Runs when an enabled item is activated. May return a promise.                                                                         |
| `onselecterror?` | `(error: unknown, context: ToolbarSelectErrorContext<NoInfer<Item>>) => void` |                | Receives what `onselect` throws or rejects with; nothing else breaks. Without it the error is reported to the window's `error` event. |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `onselect`, `role`, `aria-orientation`, `aria-label`, `aria-labelledby` and every member of `DataDrivenAuthoring<ToolbarSource<Item>, ToolbarTemplates<Item>>`.

Takes exactly one alternative of `AccessibleName`.

### ToolbarItem

One command button of a `Toolbar`. Extra members are kept and reach the snippets and `onselect`.

| Member      | Type               | Default | Description                                                                                                                            |
| ----------- | ------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `id`        | `string \| number` |         | Identity of the item: the tab stop holds it and `onselect` reports it. Non-empty, not `NaN` and unique.                                |
| `label`     | `string`           |         | Visible text and accessible name of the button, unless the `item` snippet renders it.                                                  |
| `icon?`     | `Snippet`          |         | Decorative icon shown beside the label.                                                                                                |
| `disabled?` | `boolean`          | `false` | Takes the item out of focus and activation.                                                                                            |
| `hidden?`   | `boolean`          | `false` | Leaves the item out of the markup and the keyboard order.                                                                              |
| `loading?`  | `boolean`          | `false` | Shows the button's loading state, takes the item out of the tab order and activation, and leaves focus that is already on it in place. |

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### ToolbarSource<Item extends ToolbarItem>

The data a `Toolbar` renders.

| Member  | Type              | Default | Description                                                                          |
| ------- | ----------------- | ------- | ------------------------------------------------------------------------------------ |
| `items` | `readonly Item[]` |         | The items, in order. Each id must be non-empty and unique; Toolbar throws otherwise. |

### ToolbarTemplates<Item extends ToolbarItem>

How a `Toolbar` lets a consumer customize its presentation.

| Member  | Type                                | Default | Description                                                        |
| ------- | ----------------------------------- | ------- | ------------------------------------------------------------------ |
| `item?` | `Snippet<[Item, ToolbarItemState]>` |         | Renders an item's content inside its button in place of the label. |

### ToolbarItemState

What the `item` snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `index`    | `number`  |         | Position among the visible items.                             |
| `count`    | `number`  |         | Number of visible items.                                      |
| `loading`  | `boolean` |         | True while the item shows its loading state.                  |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### ToolbarOrientation

The axis the items line up on; it decides which arrow keys move between them.

```ts
type ToolbarOrientation = 'horizontal' | 'vertical';
```

### ToolbarSelectEvent<Item extends ToolbarItem = ToolbarItem>

Passed to `onselect` when an item is activated.

| Member  | Type         | Default | Description                                                                         |
| ------- | ------------ | ------- | ----------------------------------------------------------------------------------- |
| `id`    | `Item['id']` |         | Id of the activated item.                                                           |
| `item`  | `Item`       |         | The activated item.                                                                 |
| `event` | `MouseEvent` |         | The click behind the activation, which the keyboard's Enter and Space also produce. |

### ToolbarSelectErrorContext<Item extends ToolbarItem = ToolbarItem>

Which item an error passed to `onselecterror` came from.

| Member | Type         | Default | Description                             |
| ------ | ------------ | ------- | --------------------------------------- |
| `id`   | `Item['id']` |         | Id of the item whose `onselect` failed. |
| `item` | `Item`       |         | The item whose `onselect` failed.       |

## Examples

### Sticky

```svelte
<script lang="ts">
	import { ActionBar } from '@tosic/uikit-svelte/action-bar';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `Row ${index + 1}` }));
	const actions = [
		{ id: 'archive', label: 'Archive' },
		{ id: 'move', label: 'Move' },
		{ id: 'delete', label: 'Delete' }
	];
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="scroller" role="region" aria-label="Rows" tabindex="0">
	{#each rows as row (row.id)}<p>{row.name}</p>{/each}
	<ActionBar aria-label="Row actions" placement="sticky">
		<Toolbar aria-label="Row actions" items={actions} />
	</ActionBar>
</div>
```

### Overlay

```svelte
<script module lang="ts">
	import { ActionBar } from '@tosic/uikit-svelte/action-bar';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `Row ${index + 1}` }));
	const actions = [
		{ id: 'archive', label: 'Archive' },
		{ id: 'move', label: 'Move' },
		{ id: 'delete', label: 'Delete' }
	];
</script>

<script lang="ts">
	let overlayHost = $state<HTMLElement | null>(null);
</script>

<div class="wrapper">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div bind:this={overlayHost} class="scroller" role="region" aria-label="Rows" tabindex="0">
		{#each rows as row (row.id)}<p>{row.name}</p>{/each}
	</div>
	<ActionBar aria-label="Row actions" placement="overlay" host={overlayHost}>
		<Toolbar aria-label="Row actions" items={actions} />
	</ActionBar>
</div>
```

### Shown on selection

```svelte
<script module lang="ts">
	import { ActionBar } from '@tosic/uikit-svelte/action-bar';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `Row ${index + 1}` }));
	const actions = [
		{ id: 'archive', label: 'Archive' },
		{ id: 'move', label: 'Move' },
		{ id: 'delete', label: 'Delete' }
	];
</script>

<script lang="ts">
	let selected = $state(0);
	let selectionHost = $state<HTMLElement | null>(null);
</script>

<div class="frame">
	<button type="button" onclick={() => (selected = selected === 0 ? 3 : 0)}>
		{selected === 0 ? 'Select rows' : 'Clear selection'}
	</button>
	<div class="wrapper">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div bind:this={selectionHost} class="scroller" role="region" aria-label="Rows" tabindex="0">
			{#each rows as row (row.id)}<p>{row.name}</p>{/each}
		</div>
		<ActionBar
			aria-label="Selection actions"
			placement="overlay"
			host={selectionHost}
			visible={selected > 0}
		>
			<span>{selected} selected</span>
			<Toolbar aria-label="Selection" items={actions} />
		</ActionBar>
	</div>
</div>
```

### Keep space

```svelte
<script module lang="ts">
	import { ActionBar } from '@tosic/uikit-svelte/action-bar';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `Row ${index + 1}` }));
	const actions = [
		{ id: 'archive', label: 'Archive' },
		{ id: 'move', label: 'Move' },
		{ id: 'delete', label: 'Delete' }
	];
</script>

<script lang="ts">
	let visible = $state(true);
	let keepSpace = $state(true);
	let keepHost = $state<HTMLElement | null>(null);
</script>

<div class="frame">
	<button type="button" onclick={() => (visible = !visible)}>
		{visible ? 'Hide the bar' : 'Show the bar'}
	</button>
	<label><input type="checkbox" bind:checked={keepSpace} /> Keep its space</label>
	<div class="wrapper">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div bind:this={keepHost} class="scroller" role="region" aria-label="Rows" tabindex="0">
			{#each rows as row (row.id)}<p>{row.name}</p>{/each}
		</div>
		<ActionBar aria-label="Row actions" placement="overlay" host={keepHost} {visible} {keepSpace}>
			<Toolbar aria-label="Row actions" items={actions} />
		</ActionBar>
	</div>
</div>
```
