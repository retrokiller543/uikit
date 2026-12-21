# SplitPane

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/split-pane`, `@tosic/uikit-svelte`.

## API

### SplitPane

Panes side by side or stacked, with a separator between each two that the pointer and the keyboard
move. `panes` holds `{ id, label, content?, size?, min?, max?, collapsible? }` in order; ids must be
non-empty and unique. A pane's `content` snippet renders it, or the `pane` snippet renders every
pane; both receive the pane, extra members included, and
`{ size, index, count, orientation, collapsed }`. SplitPanes can be nested. A vertical one needs a
height, and so does a horizontal one whose panes should scroll.

Sizes are percentages of the room the panes share, without the separators. A pane's `size` is its
first one, and panes without one share the rest equally. `sizes` is bindable, holds the sizes by
pane id, and wins over the panes' own. It is plain JSON, so an app can store it in `onresizeend` and
pass it back later, with `collapsed`; sizes that don't add up to 100 are scaled. Entries for panes
that are not there are ignored, but a resize keeps them in `sizes` and in the events, so a pane that
comes back has its stored size, scaled with the others. Adding, removing or reordering panes keeps
the relative sizes of the others.

`min` and `max` are each a percentage (`20`) or pixels (`'200px'`). A limit that holds a pane back
does not change `sizes`, so the pane is back at its size once there is room. When limits cannot all
hold, `min` wins and the panes overflow. Server-rendered markup already has the right sizes, pixel
limits included. A bad size, limit or `step` throws a `RangeError`.

Moving a separator takes room from the pane on that side, then from the next one beyond it once the
first is at its smallest. The arrow keys along the orientation move it by `step` percentage points,
swapped in a right-to-left context; Home and End go as far as the limits allow. `onresize` runs for
each change and `onresizeend` once per drag or key press that changed something. `disabled` stops
both. To lock a single pane, give it the same `min` and `max`. A drag decides the sizes until it
ends: its next move replaces what the app writes to `sizes` meanwhile, and `onresizeend` gives the
sizes the drag reached.

A pane with `collapsible: true` can collapse; `collapsed` is a bindable list of the ids of collapsed
panes. Enter on a separator collapses or opens the pane before it, or the one after it when the
first is not collapsible. Dragging a separator until a collapsible neighbour would be under half its
smallest size collapses it, and dragging back opens it. An arrow key does so too: toward a neighbour
at its smallest size, or when the move could change nothing, such as when the pane that grows is at
its max, it collapses that one, and away from a collapsed one it opens that one. Home
and End collapse nothing. A person cannot collapse the last open pane with Enter.
`oncollapsedchange(collapsed)` runs when a person collapses or opens a pane, before `onresize`.

A collapsed pane has size 0, stays mounted with its state and is `inert`. When focus is inside, it
moves to the separator after the pane, or before the last one. The pane across the separator takes
the room and gives it back: opening a pane by a key puts the room back exactly where it came from
as long as nothing changed in between, a change of `sizes` by the app included, and otherwise takes
it from the nearest pane first, as opening by a drag does, which follows the pointer. The pane's
entry in `sizes` stays the size it comes back to, and the open panes share the whole room in proportion to theirs, so `size` in the snippets, not `sizes`,
tells what is shown. When the app changes `collapsed`, `sizes` stays as it is and the open panes
share the room in proportion. When the open panes cannot fill it at their `max`, they grow past it
and leave no gap. When the app collapses every pane, only the separators are left, which open them
again.

Each separator is a focusable `role="separator"` that controls the pane before it and tells its size.
It is named `Resize <label of the pane before>`; `labels.separator(before, after)` changes that.

The consumer's `class` and every other attribute go to the root, `[data-ui-split-pane]`, with
`data-orientation`, `data-disabled` and, during a drag, `data-resizing`. A collapsed
`[data-ui-split-pane-pane]` has `data-collapsed`. Structural CSS only: a theme
draws the line, cursor and focus of `[data-ui-split-pane-separator]`, which has `data-resizing` while
it is dragged, and sets its thickness with `--ui-split-pane-separator-size` (8px without a theme) on
the root or above it. Set the thickness with that variable only, and put no `gap` on the root and no
margin on its parts, since the sizes are worked out from it. Put padding and border on what a pane
renders and not on the pane itself, since they keep it from getting smaller than they are,
also when it is collapsed.

**Example**

```svelte
<script lang="ts">
	import { SplitPane, type SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';

	let sizes = $state<SplitPaneSizes>();
</script>

{#snippet files()}<FileTree />{/snippet}
{#snippet editor()}<Editor />{/snippet}

<SplitPane
	bind:sizes
	panes={[
		{ id: 'files', label: 'Files', content: files, size: 25, min: '200px', max: 50 },
		{ id: 'editor', label: 'Editor', content: editor, min: 30 }
	]}
	onresizeend={({ sizes }) => save(sizes)}
/>
```

To keep the layout between visits in SvelteKit, write `sizes` and `collapsed` to a cookie in
`onresizeend` and read the cookie on the server, so the first render already has them and nothing
shifts. Stored data is not trusted: a size that is not a finite number of 0 or more throws a
`RangeError` on render, so check what the cookie holds and fall back to `undefined`, which gives the
panes' own sizes.

```ts
// src/routes/+layout.server.ts
import type { SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';

const isSize = (size: unknown) => typeof size === 'number' && Number.isFinite(size) && size >= 0;

export const load = ({ cookies }) => {
	let sizes: SplitPaneSizes | undefined;
	let collapsed: string[] | undefined;

	try {
		const stored = JSON.parse(cookies.get('split-pane') ?? '{}');

		if (Object.values(stored.sizes).every(isSize) && Array.isArray(stored.collapsed)) {
			({ sizes, collapsed } = stored);
		}
	} catch {
		// A broken cookie is the same as no cookie.
	}

	return { sizes, collapsed };
};
```

Then pass them on from `src/routes/+layout.svelte`:

```svelte
<script lang="ts">
	let { data } = $props();
	let sizes = $state(data.sizes);
	let collapsed = $state(data.collapsed ?? []);

	function save() {
		const layout = encodeURIComponent(JSON.stringify({ sizes, collapsed }));

		document.cookie = `split-pane=${layout}; path=/; max-age=31536000; samesite=lax`;
	}
</script>

<SplitPane bind:sizes bind:collapsed {panes} onresizeend={save} />
```

**Props:** `SplitPaneProps`

### SplitPaneSizes

Sizes by pane id, as percentages of the room the panes share. Plain JSON, safe to store. The entry
of a collapsed pane is the size it comes back to, and the open panes share the whole room in
proportion to theirs.

### SplitPaneProps<Pane extends SplitPanePane = SplitPanePane>

Props of `SplitPane`. `class` and every other attribute go to the root element.

| Member               | Type                                                      | Default        | Description                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `panes`              | `readonly Pane[]`                                         |                | The panes, in order. Each id must be non-empty and unique; SplitPane throws otherwise.                                                                                              |
| `pane?`              | `Snippet<[pane: Pane, state: SplitPaneState]>`            |                | Renders the content of every pane, in place of the panes' own `content`.                                                                                                            |
| `children?`          | `never`                                                   |                | Not available: the data source owns the structure.                                                                                                                                  |
| `sizes?`             | `SplitPaneSizes`                                          |                | Sizes by pane id, as percentages; they win over the panes' own `size` and are scaled to add up to 100. Bindable, and written only when a person resizes, collapses or opens a pane. |
| `collapsed?`         | `readonly string[]`                                       | `[]`           | Ids of the collapsed panes; those of panes that are not there or not `collapsible` have no effect. Bindable, and written only when a person collapses or opens a pane.              |
| `orientation?`       | `SplitPaneOrientation`                                    | `'horizontal'` | The axis the panes line up on. A vertical SplitPane needs a height.                                                                                                                 |
| `step?`              | `number`                                                  | `5`            | Percentage points an arrow key moves a separator by.                                                                                                                                |
| `disabled?`          | `boolean`                                                 | `false`        | Stops resizing and collapsing by pointer and keyboard, also during a drag, and takes the separators out of the tab order.                                                           |
| `labels?`            | `SplitPaneLabels<NoInfer<Pane>>`                          |                | Accessible names, to translate or change them.                                                                                                                                      |
| `oncollapsedchange?` | `(collapsed: string[]) => void`                           |                | Runs when a person collapses or opens a pane, with the new `collapsed`, after it and `sizes` are written.                                                                           |
| `onresize?`          | `(event: SplitPaneResizeEvent<NoInfer<Pane>>) => void`    |                | Runs for each change of sizes a person makes, collapsing included, after `sizes` is written.                                                                                        |
| `onresizeend?`       | `(event: SplitPaneResizeEndEvent<NoInfer<Pane>>) => void` |                | Runs once at the end of a drag or key press that changed something: the place to save `sizes` and `collapsed`.                                                                      |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `onresize`.

### SplitPanePane

One pane of a SplitPane. Extra members are kept and reach the snippets and the events.

| Member         | Type                                          | Default | Description                                                                                                                                                                               |
| -------------- | --------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`           | `string`                                      |         | Identity of the pane: sizes are stored by it. Non-empty and unique.                                                                                                                       |
| `label`        | `string`                                      |         | Name of the pane. The default separator label uses it.                                                                                                                                    |
| `content?`     | `Snippet<[pane: any, state: SplitPaneState]>` |         | Renders the pane's content, unless a `pane` snippet on the component renders every pane. It receives this pane, extra members included, so the snippet may name the type of its own pane. |
| `size?`        | `number`                                      |         | Initial size as a percentage of the room the panes share. Panes without one share the rest equally.                                                                                       |
| `min?`         | `SplitPaneLimit`                              | `0`     | Smallest size, a percentage (`20`) or pixels (`'200px'`).                                                                                                                                 |
| `max?`         | `SplitPaneLimit`                              | `100`   | Largest size, a percentage (`80`) or pixels (`'600px'`).                                                                                                                                  |
| `collapsible?` | `boolean`                                     | `false` | Whether the pane can collapse to nothing.                                                                                                                                                 |

### SplitPaneState

What a pane's `content` snippet and the `pane` snippet receive about the pane they render.

| Member        | Type                   | Default | Description                                                  |
| ------------- | ---------------------- | ------- | ------------------------------------------------------------ |
| `size`        | `number`               |         | Size shown, as a percentage of the room the panes share.     |
| `index`       | `number`               |         | Position of the pane in the list.                            |
| `count`       | `number`               |         | Number of panes.                                             |
| `orientation` | `SplitPaneOrientation` |         | The orientation of the SplitPane.                            |
| `collapsed`   | `boolean`              |         | Whether the pane is collapsed: it stays mounted with size 0. |

### SplitPaneOrientation

The axis the panes line up on: `horizontal` puts them side by side, `vertical` stacks them.

```ts
type SplitPaneOrientation = 'horizontal' | 'vertical';
```

### SplitPaneLimit

A size limit: a percentage of the room the panes share (`20`) or pixels (`'200px'`).

```ts
type SplitPaneLimit = number | `${number}px`;
```

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### SplitPaneSource<Pane extends SplitPanePane>

The data a `SplitPane` renders.

| Member  | Type              | Default | Description                                                                            |
| ------- | ----------------- | ------- | -------------------------------------------------------------------------------------- |
| `panes` | `readonly Pane[]` |         | The panes, in order. Each id must be non-empty and unique; SplitPane throws otherwise. |

### SplitPaneTemplates<Pane extends SplitPanePane>

How a `SplitPane` lets a consumer customize its presentation.

| Member  | Type                                           | Default | Description                                                              |
| ------- | ---------------------------------------------- | ------- | ------------------------------------------------------------------------ |
| `pane?` | `Snippet<[pane: Pane, state: SplitPaneState]>` |         | Renders the content of every pane, in place of the panes' own `content`. |

### SplitPaneLabels<Pane extends SplitPanePane = SplitPanePane>

Accessible names a SplitPane writes.

| Member       | Type                                    | Default                             | Description                              |
| ------------ | --------------------------------------- | ----------------------------------- | ---------------------------------------- |
| `separator?` | `(before: Pane, after: Pane) => string` | `Resize <label of the pane before>` | Name of the separator between two panes. |

### SplitPaneResizeEvent<Pane extends SplitPanePane = SplitPanePane>

Passed to `onresize` for each change of sizes.

| Member          | Type                            | Default | Description                                                                             |
| --------------- | ------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `previousSizes` | `SplitPaneSizes`                |         | The sizes before the change.                                                            |
| `sizes`         | `SplitPaneSizes`                |         | The sizes after the change, or when the drag or key press ended, as `sizes` holds them. |
| `before`        | `Pane`                          |         | The pane before the separator that moved.                                               |
| `after`         | `Pane`                          |         | The pane after the separator that moved.                                                |
| `source`        | `SplitPaneResizeSource`         |         | What moved the separator.                                                               |
| `event`         | `PointerEvent \| KeyboardEvent` |         | The pointer or keyboard event behind the change.                                        |

### SplitPaneResizeSource

What moved a separator.

```ts
type SplitPaneResizeSource = 'pointer' | 'keyboard';
```

### SplitPaneResizeBase<Pane extends SplitPanePane>

What the events of a resize have in common.

| Member   | Type                            | Default | Description                                                                             |
| -------- | ------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `sizes`  | `SplitPaneSizes`                |         | The sizes after the change, or when the drag or key press ended, as `sizes` holds them. |
| `before` | `Pane`                          |         | The pane before the separator that moved.                                               |
| `after`  | `Pane`                          |         | The pane after the separator that moved.                                                |
| `source` | `SplitPaneResizeSource`         |         | What moved the separator.                                                               |
| `event`  | `PointerEvent \| KeyboardEvent` |         | The pointer or keyboard event behind the change.                                        |

### SplitPaneResizeEndEvent<Pane extends SplitPanePane = SplitPanePane>

Passed to `onresizeend` once per drag or key press that changed something.

| Member       | Type                            | Default | Description                                                                             |
| ------------ | ------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `startSizes` | `SplitPaneSizes`                |         | The sizes when it started.                                                              |
| `sizes`      | `SplitPaneSizes`                |         | The sizes after the change, or when the drag or key press ended, as `sizes` holds them. |
| `before`     | `Pane`                          |         | The pane before the separator that moved.                                               |
| `after`      | `Pane`                          |         | The pane after the separator that moved.                                                |
| `source`     | `SplitPaneResizeSource`         |         | What moved the separator.                                                               |
| `event`      | `PointerEvent \| KeyboardEvent` |         | The pointer or keyboard event behind the change.                                        |

## Examples

### Two panes

```svelte
<script lang="ts">
	import { SplitPane, type SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';

	let sizes = $state<SplitPaneSizes>();
	let events = $state<string[]>([]);
</script>

<div class="frame">
	<SplitPane
		class="fill"
		bind:sizes
		pane={summary}
		aria-label="Files and editor"
		panes={[
			{ id: 'files', label: 'Files', size: 30, min: 15 },
			{ id: 'editor', label: 'Editor' }
		]}
		onresize={({ source }) => (events = [`resize (${source})`, ...events.slice(0, 2)])}
		onresizeend={({ source }) => (events = [`resizeend (${source})`, ...events.slice(0, 2)])}
	/>
</div>
<p>Drag the line, or focus it and use the arrow keys, Home and End.</p>
<p>sizes: {JSON.stringify(sizes ?? {})}</p>
<ul>
	{#each events as event, index (index)}<li>{event}</li>{/each}
</ul>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```

### Three panes

```svelte
<script lang="ts">
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
</script>

<div class="frame">
	<SplitPane
		class="fill"
		pane={summary}
		panes={[
			{ id: 'files', label: 'Files', size: 20 },
			{ id: 'editor', label: 'Editor', size: 55 },
			{ id: 'outline', label: 'Outline', size: 25 }
		]}
	/>
</div>
<p>A separator that reaches a pane's limit pushes the next pane along.</p>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```

### Vertical

```svelte
<script lang="ts">
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
</script>

<div class="frame">
	<SplitPane
		style="height: 200px"
		pane={summary}
		orientation="vertical"
		panes={[
			{ id: 'editor', label: 'Editor', size: 65 },
			{ id: 'terminal', label: 'Terminal' }
		]}
	/>
</div>
<p>A vertical SplitPane needs a height from its parent.</p>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```

### Pixel limits

```svelte
<script lang="ts">
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
</script>

<div class="frame">
	<SplitPane
		class="fill"
		pane={summary}
		panes={[
			{ id: 'files', label: 'Files', size: 30, min: '160px', max: '320px' },
			{ id: 'editor', label: 'Editor', min: 30 }
		]}
	/>
</div>
<p>Files stays between 160px and 320px at any width; Editor keeps at least 30%.</p>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```

### Collapsible

```svelte
<script lang="ts">
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';

	let collapsed = $state<string[]>(['inspector']);
</script>

<div class="frame">
	<SplitPane
		style="height: 200px"
		bind:collapsed
		pane={summary}
		panes={[
			{ id: 'sidebar', label: 'Sidebar', size: 25, min: '120px', collapsible: true },
			{ id: 'editor', label: 'Editor', min: 20 },
			{ id: 'inspector', label: 'Inspector', size: 25, min: '120px', collapsible: true }
		]}
	/>
</div>
<p>
	Drag a line past half the smallest size of the pane beside it, or focus the line and press Enter.
</p>
<p>
	<button type="button" onclick={() => (collapsed = [])}>Open all</button>
	collapsed: {JSON.stringify(collapsed)}
</p>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```

### Nested

```svelte
<script lang="ts">
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
</script>

<div class="frame">
	<SplitPane
		style="height: 200px"
		aria-label="Workspace"
		panes={[
			{ id: 'files', label: 'Files', size: 25 },
			{ id: 'main', label: 'Main' }
		]}
	>
		{#snippet pane(entry, state)}
			{#if entry.id === 'main'}
				<SplitPane
					aria-label="Editor and terminal"
					orientation="vertical"
					pane={summary}
					panes={[
						{ id: 'editor', label: 'Editor', size: 70 },
						{ id: 'terminal', label: 'Terminal' }
					]}
				/>
			{:else}
				{@render summary(entry, state)}
			{/if}
		{/snippet}
	</SplitPane>
</div>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```

### Disabled

```svelte
<script lang="ts">
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
</script>

<div class="frame">
	<SplitPane
		class="fill"
		pane={summary}
		disabled
		panes={[
			{ id: 'files', label: 'Files', size: 30 },
			{ id: 'editor', label: 'Editor' }
		]}
	/>
</div>
<p>The separator is out of the tab order and shows no resize cursor.</p>

{#snippet summary(entry: { label: string }, state: { size: number })}<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>{/snippet}
```
