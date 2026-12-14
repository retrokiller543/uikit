# Sortable

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### createOrderController

Creates the bridge between a sortable and your data. Pass `items` to read the current id order
and `move` to apply a requested reorder; the controller tracks `pending` and `error` reactively
and refuses overlapping moves. Hand the result to `createSortable({ order })`, or call
`order.move(id, index)` directly from your own controls.

```ts
function createOrderController<Id extends SortableId>(
	options: OrderControllerOptions<Id>
): OrderController<Id>;
```

### createSortable

Creates DOM-geometry-based pointer and keyboard sorting. Do not combine it directly with a
virtual `DataList` or `DataGrid`: offscreen items are unmounted, and overscan cannot supply
complete geometry or make pointer reorder correct.

The sortable never mutates your data: it previews a drop position while dragging and, on drop,
asks `options.order` to apply the move. Attach `zone` to the list container, `item(id)` to each
item and, optionally, `handle(id)` to a grip inside the item (with a handle, only the handle
starts a drag). Keyboard: Space or Enter on the focused item or handle picks it up, the
orientation's arrow keys step it (reversed in a horizontal list under `dir="rtl"`), Space or
Enter drops and Escape cancels; progress is announced through a polite live region. One drag
runs at a time: a second pointer or a keyboard pickup cancels the drag before it, and the end of
a keyboard pickup is announced. Dragging is disabled while a move is pending.

```ts
function createSortable<Id extends SortableId>(
	options: SortableOptions<Id>
): SortableController<Id>;
```

**Example**

```svelte
<script lang="ts">
	import { createOrderController, createSortable } from '@tosic/uikit-svelte/attachments';

	let todos = $state([
		{ id: 1, title: 'Write' },
		{ id: 2, title: 'Ship' }
	]);
	const order = createOrderController({
		items: () => todos.map((todo) => todo.id),
		move: ({ activeId, toIndex }) => {
			const item = todos.find((todo) => todo.id === activeId)!;
			todos = todos.filter((todo) => todo !== item);
			todos.splice(toIndex, 0, item);
		}
	});
	const sortable = createSortable({ order, label: (id) => todos.find((t) => t.id === id)!.title });
</script>

<ul {@attach sortable.zone}>
	{#each todos as todo (todo.id)}
		<li {@attach sortable.item(todo.id)}>{todo.title}</li>
	{/each}
</ul>
```

### OrderControllerOptions<Id extends SortableId>

Options for `createOrderController`.

| Option  | Type                  | Default | Description                                                                                                 |
| ------- | --------------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| `items` | `() => readonly Id[]` |         | Reads the current ids in display order. Called on every access, so it may read reactive state.              |
| `move`  | `OrderMutation<Id>`   |         | Applies a move to your data. The controller never changes the list itself; `items` must reflect the result. |

### SortableId

Stable identity of a sortable item. Must be unique within one sortable and not change when items reorder.

```ts
type SortableId = string | number;
```

### OrderMutation<Id extends SortableId>

Applies a reorder to your data, synchronously or by returning a promise. A rejection or throw
is reported as the order's `error` and, for sortable gestures, to `onError`.

```ts
type OrderMutation<Id extends SortableId> = (intent: ReorderIntent<Id>) => void | Promise<unknown>;
```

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

### OrderController<Id extends SortableId>

Bridges a sortable to your data: exposes the ordered ids, turns a requested move into a
`ReorderIntent`, runs your mutation and tracks its pending and error state.

| Member    | Type                                                   | Default | Description                                                                                                                                                                                                                                                                          |
| --------- | ------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ids`     | `readonly Id[]`                                        |         | Current ids in display order, as returned by `items`.                                                                                                                                                                                                                                |
| `pending` | `boolean`                                              |         | True while a `move` mutation is in flight. Reactive; sortable gestures are disabled while it is true.                                                                                                                                                                                |
| `error`   | `unknown`                                              |         | The error from the last failed `move`, cleared when the next move starts. Reactive.                                                                                                                                                                                                  |
| `move`    | `(activeId: Id, toIndex: number) => Promise<void>`     |         | Moves an item to `toIndex` (the index it will have afterwards, clamped to the list) by calling your mutation, then resolves. Resolves without calling it when the index is unchanged. Rejects with the mutation's error, and throws if the id is unknown or another move is pending. |
| `intent`  | `(activeId: Id, toIndex: number) => ReorderIntent<Id>` |         | Computes the `ReorderIntent` for moving an item without applying it. Throws if the id is unknown.                                                                                                                                                                                    |

### SortableOptions<Id extends SortableId>

Options for `createSortable`. Options typed as `T | (() => T)` accept a getter and are re-read on each use.

| Option                       | Type                                                                                   | Default                                                         | Description                                                                                                                                                                                                                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `order`                      | `OrderController<Id>`                                                                  |                                                                 | Supplies the ordered ids and applies moves. The sortable is disabled while `order.pending` is true.                                                                                                                                                                                                                |
| `orientation?`               | `SortableOrientation \| (() => SortableOrientation)`                                   | `'vertical'`                                                    | Axis of the list; also picks the arrow keys for keyboard sorting; horizontal lists reverse Left and Right under `dir="rtl"`.                                                                                                                                                                                       |
| `layout?`                    | `SortableLayout \| (() => SortableLayout)`                                             | `'linear'`                                                      | Uses two-dimensional collision and slot projection for wrapped rows such as CSS Grid.                                                                                                                                                                                                                              |
| `activationDistance?`        | `number \| (() => number)`                                                             | `5`                                                             | Pointer travel in pixels before a press becomes a drag.                                                                                                                                                                                                                                                            |
| `disabled?`                  | `boolean \| (() => boolean)`                                                           | `false`                                                         | Turns off pointer and keyboard dragging while keeping the attachments in place.                                                                                                                                                                                                                                    |
| `canDrag?`                   | `(id: Id) => boolean`                                                                  | `() => true`                                                    | Return false to make an item undraggable (it still takes part in the layout and as a drop target).                                                                                                                                                                                                                 |
| `preventFocusOnPointerDown?` | `boolean \| (() => boolean)`                                                           | `false`                                                         | Prevents native focus on pointer down so dragging does not steal focus; a press that never becomes a drag still produces its click.                                                                                                                                                                                |
| `pointerTypes?`              | `readonly PointerType[] \| (() => readonly PointerType[] \| undefined)`                |                                                                 | Pointer types (`'mouse'`, `'touch'`, `'pen'`) allowed to start a drag; a handle can set its own. A drag source that takes touch gets `touch-action: none`, one that does not keeps scrolling by touch. A getter is read on each pointer down, and for `touch-action` when the source is attached. Defaults to all. |
| `autoScroll?`                | `boolean \| SortableAutoScrollOptions \| (() => boolean \| SortableAutoScrollOptions)` | `false`                                                         | Edge-scrolls an overflowing zone during pointer drag. `true` uses the default tuning.                                                                                                                                                                                                                              |
| `label?`                     | `(id: Id) => string`                                                                   | `String(id)`                                                    | Human-readable name of an item, used for the handle's "Move …" label and screen reader announcements.                                                                                                                                                                                                              |
| `announcedPosition?`         | `(index: number) => SortableAnnouncedPosition`                                         | `(index) => ({ position: index + 1, total: order.ids.length })` | Maps an index in `order.ids` to the position and total that screen reader announcements state. Use it when the sortable holds only part of a longer list, such as one page: `(index) => ({ position: pageStart + index + 1, total })`.                                                                             |
| `visual?`                    | `SortableVisual \| (() => SortableVisual)`                                             | `'default'`                                                     | Applies the bundled lift/displacement presentation. State hooks remain available with `none`.                                                                                                                                                                                                                      |
| `onPreview?`                 | `(intent: ReorderIntent<Id>) => void`                                                  |                                                                 | Called when a drag starts and each time the previewed landing position is recomputed (pointer move, keyboard step), before anything is committed.                                                                                                                                                                  |
| `onVisualChange?`            | `(change: SortableVisualChange<Id>) => void`                                           |                                                                 | Called with the full drag state when a drag starts, updates and ends. Use it to drive custom visuals.                                                                                                                                                                                                              |
| `onError?`                   | `(error: unknown, intent: ReorderIntent<Id>) => void`                                  |                                                                 | Called when committing a drop fails (the mutation threw or rejected). Moves started with `move()` reject instead.                                                                                                                                                                                                  |

### SortableOrientation

Axis along which items are laid out; decides which arrow keys step an item (horizontal lists reverse them under right-to-left writing) and which axis auto-scroll follows.

```ts
type SortableOrientation = 'horizontal' | 'vertical';
```

### SortableLayout

`linear` is a single row or column; `wrapped` is a multi-row layout such as CSS Grid or flex-wrap,
where the drop slot is the nearest item edge in two dimensions.

```ts
type SortableLayout = 'linear' | 'wrapped';
```

### PointerType

Kind of device that a pointer event comes from, as in `PointerEvent.pointerType`.

```ts
type PointerType = 'mouse' | 'touch' | 'pen';
```

### SortableAutoScrollOptions

Tuning for edge auto-scroll of the zone during a pointer drag.

| Option      | Type     | Default | Description                                                                                    |
| ----------- | -------- | ------- | ---------------------------------------------------------------------------------------------- |
| `edge?`     | `number` | `32`    | Distance from the zone edge, in pixels, that starts scrolling. Speed ramps up toward the edge. |
| `maxSpeed?` | `number` | `18`    | Maximum pixels scrolled per animation frame.                                                   |

### SortableAnnouncedPosition

The place of an item as screen reader announcements state it: "Position 12 of 40".

| Member     | Type     | Default | Description                                 |
| ---------- | -------- | ------- | ------------------------------------------- |
| `position` | `number` |         | Position in the whole list, counted from 1. |
| `total`    | `number` |         | Number of items in the whole list.          |

### SortableVisual

`default` applies the bundled structural displacement (items translate to their projected slot); `none` leaves all presentation to you.

```ts
type SortableVisual = 'default' | 'none';
```

### SortableVisualChange<Id extends SortableId>

Reported to `onVisualChange`. `active` fires when a drag starts and on every update; `idle`
fires once when it ends, with the last state, and says why it ended.

Exactly one of these alternatives applies.

**Alternative 1**

| Member   | Type                             | Default | Description                                                                                 |
| -------- | -------------------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `phase`  | `'active'`                       |         | A drag is in progress.                                                                      |
| `reason` | `'start' \| 'move' \| 'preview'` |         | `start` on pickup, `move` for pointer movement and scrolling, `preview` for keyboard steps. |
| `state`  | `SortableVisualState<Id>`        |         | The drag as it is now.                                                                      |

**Alternative 2**

| Member     | Type                                                                      | Default | Description                                                                                                                                                                                                                |
| ---------- | ------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `phase`    | `'idle'`                                                                  |         | The drag has ended.                                                                                                                                                                                                        |
| `reason`   | `'drop' \| 'cancel' \| 'destroyed' \| 'item-detached' \| 'zone-detached'` |         | `drop` on commit (fires before your mutation runs), `cancel` for Escape, `cancel()`, a lost pointer or another drag starting, `destroyed`, or `item-detached` / `zone-detached` when the active item or zone left the DOM. |
| `previous` | `SortableVisualState<Id>`                                                 |         | The last state of the drag that ended.                                                                                                                                                                                     |

### SortableVisualState<Id extends SortableId>

Snapshot of an in-progress drag, passed to `onVisualChange` so you can render your own presentation.

| Member          | Type                               | Default | Description                                                                                                                                                   |
| --------------- | ---------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `input`         | `SortableInput`                    |         | Whether the drag was started by pointer or keyboard.                                                                                                          |
| `activeId`      | `Id`                               |         | The item being dragged.                                                                                                                                       |
| `activeElement` | `HTMLElement`                      |         | The dragged item's element.                                                                                                                                   |
| `activeRect`    | `DOMRectReadOnly`                  |         | The dragged item's viewport rectangle, captured at drag start and, in a pointer drag, adjusted for any scrolling since.                                       |
| `intent`        | `ReorderIntent<Id>`                |         | Where the item would land if dropped now.                                                                                                                     |
| `movement`      | `Point`                            |         | How far the dragged item has to move to stay under the pointer, in pixels: pointer travel plus any scrolling since the drag started. Zero for keyboard drags. |
| `rects`         | `ReadonlyMap<Id, DOMRectReadOnly>` |         | Viewport rectangles of the registered items, captured at drag start and, in a pointer drag, adjusted for any scrolling since.                                 |
| `offsets`       | `ReadonlyMap<Id, Point>`           |         | Pixel translation to apply to each item so the list looks reordered; the active item's offset equals `movement`.                                              |

### SortableInput

Device that started the current drag: a pointer drag or a keyboard pickup.

```ts
type SortableInput = 'pointer' | 'keyboard';
```

### Point

A position or offset in CSS pixels.

| Member | Type     | Default | Description                                    |
| ------ | -------- | ------- | ---------------------------------------------- |
| `x`    | `number` |         | Horizontal component, increasing to the right. |
| `y`    | `number` |         | Vertical component, increasing downwards.      |

### SortableController<Id extends SortableId>

Controller returned by `createSortable`. Attach `zone` to the list container, `item(id)`
to each item and optionally `handle(id)` inside it.

| Member     | Type                                                                   | Default | Description                                                                                                                                                                                            |
| ---------- | ---------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `disabled` | `boolean`                                                              |         | True when sorting is disabled, either by the `disabled` option or because `order` has a move pending.                                                                                                  |
| `zone`     | `Attachment<HTMLElement>`                                              |         | Attach to the list container. Marks it as the sortable zone, bounds the drag, hosts the screen reader live region (inserted after it) and receives the drag state attributes.                          |
| `item`     | `(id: Id, options?: SortableItemOptions) => Attachment<HTMLElement>`   |         | Registers item geometry and acts as the drag surface when no handle is attached. Attaching a second element with an id that is already registered throws.                                              |
| `handle`   | `(id: Id, options?: SortableHandleOptions) => Attachment<HTMLElement>` |         | Optionally transfers pointer and keyboard drag activation from the item to this element.                                                                                                               |
| `move`     | `(id: Id, offset: number) => Promise<void>`                            |         | Moves an item by a relative number of positions (for example from a menu or button) through `order.move`, clamped to the list. Rejects like `order.move` does; unaffected by `disabled` and `canDrag`. |
| `cancel`   | `() => void`                                                           |         | Cancels any active drag and restores items without moving anything. Ending a keyboard pickup is announced, as with Escape.                                                                             |
| `destroy`  | `() => void`                                                           |         | Cancels any active drag and releases all registrations. Call when the sortable is no longer used.                                                                                                      |

### SortableItemOptions

Options for `SortableController.item`.

| Option      | Type      | Default | Description                                                        |
| ----------- | --------- | ------- | ------------------------------------------------------------------ |
| `pointer?`  | `boolean` | `true`  | Makes the item itself a pointer drag source when no handle exists. |
| `keyboard?` | `boolean` | `true`  | Adds generic pickup/drop keyboard handling.                        |

### SortableHandleOptions

Options for `SortableController.handle`.

| Option          | Type                                                                    | Default | Description                                                                                                                                                                      |
| --------------- | ----------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pointer?`      | `boolean`                                                               | `true`  | Makes the handle a pointer drag source.                                                                                                                                          |
| `pointerTypes?` | `readonly PointerType[] \| (() => readonly PointerType[] \| undefined)` |         | Pointer types that may start a drag from this handle, instead of the sortable's `pointerTypes`. A getter is read at the same moments as that option; undefined falls back to it. |
| `keyboard?`     | `boolean`                                                               | `true`  | Adds generic pickup/drop keyboard handling.                                                                                                                                      |

## Examples

### Handle

```svelte
<script lang="ts">
	import { createOrderController, createSortable } from '@tosic/uikit-svelte/attachments';

	type Task = { id: string; title: string; detail: string };
	let tasks = $state<Task[]>([
		{ id: 'capture', title: 'Capture receipts', detail: 'Collect supporting documents' },
		{ id: 'match', title: 'Match entries', detail: 'Reconcile imported transactions' },
		{ id: 'review', title: 'Review report', detail: 'Resolve outstanding differences' },
		{ id: 'close', title: 'Close the month', detail: 'Lock the period for edits' }
	]);
	const taskOrder = createOrderController({
		items: () => tasks.map((task) => task.id),
		move: ({ activeId, toIndex }) => {
			const moved = tasks.find((task) => task.id === activeId);
			if (!moved) return;
			const next = tasks.filter((task) => task !== moved);
			next.splice(toIndex, 0, moved);
			tasks = next;
		}
	});
	const sortable = createSortable({
		order: taskOrder,
		label: (id) => tasks.find((task) => task.id === id)?.title ?? id
	});
</script>

<ol class="list" {@attach sortable.zone}>
	{#each tasks as task, index (task.id)}
		<li class="card" {@attach sortable.item(task.id)}>
			<button
				class="grip"
				type="button"
				aria-label={`Reorder ${task.title}`}
				{@attach sortable.handle(task.id)}
			>
				⠿
			</button>
			<span class="text">
				<strong>{task.title}</strong>
				<small>{task.detail}</small>
			</span>
			<span class="moves">
				<button
					type="button"
					aria-label={`Move ${task.title} up`}
					disabled={index === 0}
					onclick={() => sortable.move(task.id, -1)}
				>
					↑
				</button>
				<button
					type="button"
					aria-label={`Move ${task.title} down`}
					disabled={index === tasks.length - 1}
					onclick={() => sortable.move(task.id, 1)}
				>
					↓
				</button>
			</span>
		</li>
	{/each}
</ol>
```

### Whole item

```svelte
<script lang="ts">
	import { createOrderController, createSortable } from '@tosic/uikit-svelte/attachments';

	type Task = { id: string; title: string; detail: string };
	let tasks = $state<Task[]>([
		{ id: 'capture', title: 'Capture receipts', detail: 'Collect supporting documents' },
		{ id: 'match', title: 'Match entries', detail: 'Reconcile imported transactions' },
		{ id: 'review', title: 'Review report', detail: 'Resolve outstanding differences' },
		{ id: 'close', title: 'Close the month', detail: 'Lock the period for edits' }
	]);
	let inspected = $state('Nothing inspected');
	const taskOrder = createOrderController({
		items: () => tasks.map((task) => task.id),
		move: ({ activeId, toIndex }) => {
			const moved = tasks.find((task) => task.id === activeId);
			if (!moved) return;
			const next = tasks.filter((task) => task !== moved);
			next.splice(toIndex, 0, moved);
			tasks = next;
		}
	});
	const sortable = createSortable({
		order: taskOrder,
		label: (id) => tasks.find((task) => task.id === id)?.title ?? id
	});
</script>

<div class="example">
	<ol class="list" {@attach sortable.zone}>
		{#each tasks as task, index (task.id)}
			<li class="card" {@attach sortable.item(task.id)}>
				<span class="index">{index + 1}</span>
				<span class="text">
					<strong>{task.title}</strong>
					<small>{task.detail}</small>
				</span>
				<button type="button" onclick={() => (inspected = `Inspected ${task.title}`)}>
					Inspect
				</button>
			</li>
		{/each}
	</ol>
	<output>{inspected}</output>
</div>
```

### Wrapped grid

```svelte
<script lang="ts">
	import { createOrderController, createSortable } from '@tosic/uikit-svelte/attachments';

	let tiles = $state(['Rent', 'Food', 'Travel', 'Health', 'Gifts', 'Savings', 'Fun', 'Tax']);
	const tileOrder = createOrderController({
		items: () => tiles,
		move: ({ activeId, toIndex }) => {
			const next = tiles.filter((tile) => tile !== activeId);
			next.splice(toIndex, 0, activeId);
			tiles = next;
		}
	});
	const grid = createSortable({ order: tileOrder, orientation: 'horizontal', layout: 'wrapped' });
</script>

<ul class="grid" {@attach grid.zone}>
	{#each tiles as tile (tile)}
		<li class="tile" {@attach grid.item(tile)}>{tile}</li>
	{/each}
</ul>
```
