# Reference: @tosic/uikit-svelte/split-pane

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/split-pane`.

## API

### SplitPane

Panes side by side or stacked, with a separator between each two that the pointer and the keyboard
move. `panes` holds `{ id, label, content?, size?, min?, max? }` in order; ids must be non-empty and
unique. A pane's `content` snippet renders it, or the `pane` snippet renders every pane; both
receive the pane, extra members included, and `{ size, index, count, orientation }`. SplitPanes can
be nested. A vertical one needs a height, and so does a horizontal one whose panes should scroll.

Sizes are percentages of the room the panes share, without the separators. A pane's `size` is its
first one, and panes without one share the rest equally. `sizes` is bindable, holds the sizes by pane
id, and wins over the panes' own. It is plain JSON, so an app can store it in `onresizeend` and pass
it back later; entries for panes that are gone are ignored, and sizes that don't add up to 100 are
scaled. Adding, removing or reordering panes keeps the relative sizes of the others.

`min` and `max` are each a percentage (`20`) or pixels (`'200px'`). A limit that holds a pane back
does not change `sizes`, so the pane is back at its size once there is room. When limits cannot all
hold, `min` wins and the panes overflow. Server-rendered markup already has the right sizes, pixel
limits included. A bad size, limit or `step` throws a `RangeError`.

Moving a separator takes room from the pane on that side, then from the next one beyond it once the
first is at its smallest. The arrow keys along the orientation move it by `step` percentage points,
swapped in a right-to-left context; Home and End go as far as the limits allow. `onresize` runs for
each change and `onresizeend` once per drag or key press that changed something. `disabled` stops
both. To lock a single pane, give it the same `min` and `max`.

Each separator is a focusable `role="separator"` that controls the pane before it and tells its size.
It is named `Resize <label of the pane before>`; `labels.separator(before, after)` changes that.

The consumer's `class` and every other attribute go to the root, `[data-ui-split-pane]`, with
`data-orientation`, `data-disabled` and, during a drag, `data-resizing`. Structural CSS only: a theme
draws the line, cursor and focus of `[data-ui-split-pane-separator]`, which has `data-resizing` while
it is dragged, and sets its thickness with `--ui-split-pane-separator-size` (8px without a theme) on
the root or above it. Set the thickness with that variable only, and put no `gap` on the root and no
margin on its parts, since the sizes are worked out from it.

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

**Props:** `SplitPaneProps`

### SplitPanePane

One pane of a SplitPane. Extra members are kept and reach the snippets and the events.

| Member     | Type                                          | Default | Description                                                                                                                                                                               |
| ---------- | --------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`       | `string`                                      |         | Identity of the pane: sizes are stored by it. Non-empty and unique.                                                                                                                       |
| `label`    | `string`                                      |         | Name of the pane. The default separator label uses it.                                                                                                                                    |
| `content?` | `Snippet<[pane: any, state: SplitPaneState]>` |         | Renders the pane's content, unless a `pane` snippet on the component renders every pane. It receives this pane, extra members included, so the snippet may name the type of its own pane. |
| `size?`    | `number`                                      |         | Initial size as a percentage of the room the panes share. Panes without one share the rest equally.                                                                                       |
| `min?`     | `SplitPaneLimit`                              | `0`     | Smallest size, a percentage (`20`) or pixels (`'200px'`).                                                                                                                                 |
| `max?`     | `SplitPaneLimit`                              | `100`   | Largest size, a percentage (`80`) or pixels (`'600px'`).                                                                                                                                  |

### SplitPaneState

What a pane's `content` snippet and the `pane` snippet receive about the pane they render.

| Member        | Type                   | Default | Description                                              |
| ------------- | ---------------------- | ------- | -------------------------------------------------------- |
| `size`        | `number`               |         | Size shown, as a percentage of the room the panes share. |
| `index`       | `number`               |         | Position of the pane in the list.                        |
| `count`       | `number`               |         | Number of panes.                                         |
| `orientation` | `SplitPaneOrientation` |         | The orientation of the SplitPane.                        |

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

### SplitPaneLabels<Pane extends SplitPanePane = SplitPanePane>

Accessible names a SplitPane writes.

| Member       | Type                                    | Default                             | Description                              |
| ------------ | --------------------------------------- | ----------------------------------- | ---------------------------------------- |
| `separator?` | `(before: Pane, after: Pane) => string` | `Resize <label of the pane before>` | Name of the separator between two panes. |

### SplitPaneProps<Pane extends SplitPanePane = SplitPanePane>

Props of `SplitPane`. `class` and every other attribute go to the root element.

| Member         | Type                                                      | Default        | Description                                                                                                                                              |
| -------------- | --------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `panes`        | `readonly Pane[]`                                         |                | The panes, in order. Each id must be non-empty and unique; SplitPane throws otherwise.                                                                   |
| `pane?`        | `Snippet<[pane: Pane, state: SplitPaneState]>`            |                | Renders the content of every pane, in place of the panes' own `content`.                                                                                 |
| `children?`    | `never`                                                   |                | Not available: the data source owns the structure.                                                                                                       |
| `sizes?`       | `SplitPaneSizes`                                          |                | Sizes by pane id, as percentages; they win over the panes' own `size` and are scaled to add up to 100. Bindable, and written only when a person resizes. |
| `orientation?` | `SplitPaneOrientation`                                    | `'horizontal'` | The axis the panes line up on. A vertical SplitPane needs a height.                                                                                      |
| `step?`        | `number`                                                  | `5`            | Percentage points an arrow key moves a separator by.                                                                                                     |
| `disabled?`    | `boolean`                                                 | `false`        | Stops resizing by pointer and keyboard, also during a drag, and takes the separators out of the tab order.                                               |
| `labels?`      | `SplitPaneLabels<NoInfer<Pane>>`                          |                | Accessible names, to translate or change them.                                                                                                           |
| `onresize?`    | `(event: SplitPaneResizeEvent<NoInfer<Pane>>) => void`    |                | Runs for each change of sizes a person makes, after `sizes` is written.                                                                                  |
| `onresizeend?` | `(event: SplitPaneResizeEndEvent<NoInfer<Pane>>) => void` |                | Runs once at the end of a drag or key press that changed something: the place to save `sizes`.                                                           |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `onresize`.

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

### SplitPaneSizes

Sizes by pane id, as percentages of the room the panes share. Plain JSON, safe to store.

### SplitPaneResizeEvent<Pane extends SplitPanePane = SplitPanePane>

Passed to `onresize` for each change of sizes.

| Member          | Type                            | Default | Description                                      |
| --------------- | ------------------------------- | ------- | ------------------------------------------------ |
| `sizes`         | `SplitPaneSizes`                |         | The sizes after the change.                      |
| `previousSizes` | `SplitPaneSizes`                |         | The sizes before the change.                     |
| `before`        | `Pane`                          |         | The pane before the separator that moved.        |
| `after`         | `Pane`                          |         | The pane after the separator that moved.         |
| `source`        | `SplitPaneResizeSource`         |         | What moved the separator.                        |
| `event`         | `PointerEvent \| KeyboardEvent` |         | The pointer or keyboard event behind the change. |

### SplitPaneResizeSource

What moved a separator.

```ts
type SplitPaneResizeSource = 'pointer' | 'keyboard';
```

### SplitPaneResizeEndEvent<Pane extends SplitPanePane = SplitPanePane>

Passed to `onresizeend` once per drag or key press that changed something.

| Member       | Type                            | Default | Description                                  |
| ------------ | ------------------------------- | ------- | -------------------------------------------- |
| `sizes`      | `SplitPaneSizes`                |         | The sizes when the drag or key press ended.  |
| `startSizes` | `SplitPaneSizes`                |         | The sizes when it started.                   |
| `before`     | `Pane`                          |         | The pane before the separator that moved.    |
| `after`      | `Pane`                          |         | The pane after the separator that moved.     |
| `source`     | `SplitPaneResizeSource`         |         | What moved the separator.                    |
| `event`      | `PointerEvent \| KeyboardEvent` |         | The pointer or keyboard event that ended it. |
