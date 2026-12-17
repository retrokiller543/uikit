# Toolbar

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/toolbar`, `@tosic/uikit-svelte`.

## API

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

### Default

```svelte
<script module lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const edit = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' },
		{ id: 'delete', label: 'Delete', disabled: true }
	];
</script>

<script lang="ts">
	let events = $state<string[]>([]);
</script>

<div class="frame">
	<Toolbar
		items={edit}
		aria-label="Edit"
		onselect={({ id, event }) => {
			events = [`${id} (${event.detail === 0 ? 'key' : 'click'})`, ...events];
		}}
	/>
	<p>Tab enters once; arrows, Home and End move.</p>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Vertical

```svelte
<script lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const edit = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' },
		{ id: 'delete', label: 'Delete', disabled: true }
	];
</script>

<div class="frame">
	<Toolbar items={edit} aria-label="Edit" orientation="vertical" />
</div>
```

### Icons, hidden and loading items

```svelte
<script lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	let saving = $state(false);
</script>

<div class="frame">
	<Toolbar
		aria-label="Document"
		items={[
			{ id: 'star', label: 'Star', icon: star },
			{ id: 'save', label: 'Save', loading: saving },
			{ id: 'secret', label: 'Secret', hidden: true },
			{ id: 'share', label: 'Share' }
		]}
		onselect={async ({ id }) => {
			if (id !== 'star') return;
			saving = true;
			await new Promise((resolve) => setTimeout(resolve, 1200));
			saving = false;
		}}
	/>
	<p>Star starts Save's loading state; a loading item is skipped.</p>
</div>

{#snippet star()}<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
		<path
			d="M10 2l2.4 5 5.6.7-4.1 3.8 1 5.5L10 14.3 5.1 17l1-5.5L2 7.7 7.6 7z"
			fill="currentColor"
		/>
	</svg>{/snippet}
```

### Item snippet

```svelte
<script lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const edit = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' },
		{ id: 'delete', label: 'Delete', disabled: true }
	];
</script>

<div class="frame">
	<Toolbar items={edit} aria-label="Edit">
		{#snippet item(entry, state)}
			<span>{state.index + 1}. {entry.label}</span>
		{/snippet}
	</Toolbar>
</div>
```

### Errors

```svelte
<script lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	let events = $state<string[]>([]);
</script>

<div class="frame">
	<Toolbar
		aria-label="Failing commands"
		items={[
			{ id: 'throw', label: 'Throw' },
			{ id: 'reject', label: 'Reject' }
		]}
		onselect={({ id }) => {
			if (id === 'throw') throw new Error('It threw');
			return Promise.reject(new Error('It rejected'));
		}}
		onselecterror={(error, { id }) => {
			events = [`${id}: ${(error as Error).message}`, ...events];
		}}
	/>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Changing items

```svelte
<script module lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const edit = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' },
		{ id: 'delete', label: 'Delete', disabled: true }
	];
</script>

<script lang="ts">
	let items = $state([...edit]);
</script>

<div class="frame">
	<Toolbar {items} aria-label="Edit" />
	<button type="button" onclick={() => (items = items.slice(1))}>Remove first</button>
	<button type="button" onclick={() => (items = [...edit])}>Reset</button>
	<p>With focus on the removed item, focus moves to the nearest one.</p>
</div>
```

### Right to left

```svelte
<script lang="ts">
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const edit = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' },
		{ id: 'delete', label: 'Delete', disabled: true }
	];
</script>

<div class="frame" dir="rtl">
	<Toolbar items={edit} aria-label="Edit" />
</div>
```
