# Draggable

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### createDraggable

Creates a pointer-driven drag controller. Attach `controller.target` to the element to move and
optionally `controller.handle` to the element(s) that start the drag, then apply
`event.movement` to the target in `onMove`. The controller only reports movement and sets
state attributes (`data-ui-draggable`, `data-ui-dragging`, `data-ui-drag-handle`,
`data-ui-drag-source-active`); it never moves anything itself.

Only the primary button starts a drag. The pointer is captured for the drag, and the click
following a completed drag is suppressed. Call `destroy()` when finished.

```ts
function createDraggable<Data = unknown>(options?: DraggableOptions<Data>): DraggableController;
```

**Example**

```svelte
const drag = createDraggable({ onMove: (e) => (offset = e.movement) });
// <div {@attach drag.target} style:translate="{offset.x}px {offset.y}px">...</div>
```

### distance

Builds a `DragActivation` requiring the pointer to travel `pixels` (in CSS pixels,
measured in a straight line from pointer down) before a drag starts. Until then no drag
callbacks fire and a plain click still goes through.

```ts
function distance(pixels: number): DragActivation;
```

**Parameters**

- `pixels` Non-negative finite distance. Throws a `RangeError` otherwise.

### restrictToAxis

Drag modifier that constrains movement to one axis by zeroing the other axis of the movement.

```ts
function restrictToAxis(axis: 'horizontal' | 'vertical'): DragModifier;
```

**Parameters**

- `axis` `'horizontal'` keeps only x movement, `'vertical'` keeps only y movement.

### restrictToParent

Drag modifier that keeps the dragged target inside the drag surface. The surface is
`DraggableOptions.surface` when provided, otherwise the target's parent element, measured when
the drag starts. Place it before modifiers that should see the clamped movement. When no
surface rectangle is available the movement is left unchanged.

Chaining it with `snapToGrid` does not snap inside the surface: in either order the target can
end up past the edge or off the grid. Use `snapToGridInParent` for that.

```ts
function restrictToParent(): DragModifier;
```

### snapToGrid

Drag modifier that rounds the movement to the nearest multiple of the grid size, in CSS
pixels. Snapping applies to the offset from the drag origin, not to absolute page positions.

Chaining it with `restrictToParent()` does not snap inside the surface: snapping after clamping
can push the target past the edge, and clamping after snapping leaves it off the grid at the
edge. Use `snapToGridInParent` for that.

```ts
function snapToGrid(size: number | Point): DragModifier;
```

**Parameters**

- `size` One size for both axes, or a point with a separate size per axis. Throws a
  `RangeError` unless both sizes are greater than zero.

### snapToGridInParent

Drag modifier that snaps the movement to the grid, like `snapToGrid`, while keeping the target
inside the drag surface, like `restrictToParent`: the target rests on the nearest grid position
inside the surface. The surface is measured as for `restrictToParent`. When no grid position
fits inside, the movement is clamped as `restrictToParent` would clamp it; when no surface
rectangle is available it only snaps. Adding `restrictToParent()` to the chain, in either
order, does not change the result.

```ts
function snapToGridInParent(size: number | Point): DragModifier;
```

**Parameters**

- `size` One size for both axes, or a point with a separate size per axis, measured from
  the drag origin. Throws a `RangeError` unless both sizes are greater than zero.

**Example**

```svelte
// Moves in 24px steps and never leaves the surface (or the target's parent).
const drag = createDraggable({ modifiers: [snapToGridInParent(24)] });
```

### DraggableOptions<Data = unknown>

Options for `createDraggable`. Options marked as functions are re-read on every use, so pass a getter to make them reactive.

| Option                       | Type                                                                                       | Default       | Description                                                                                                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `data?`                      | `Data \| (() => Data)`                                                                     |               | Arbitrary data exposed on every drag event as `data` and `session.data`. A function is called once when a drag starts.                                                                                                                                                         |
| `activation?`                | `DragActivation \| (() => DragActivation)`                                                 | `distance(5)` | Distance the pointer must travel before a drag starts, from `distance()`. A function is read at each pointer move before the drag starts.                                                                                                                                      |
| `surface?`                   | `() => HTMLElement \| undefined`                                                           |               | Returns the element that defines the drag area. It supplies `coordinates.local` and the bounds for `restrictToParent` and `snapToGridInParent`; when it returns nothing the target's parent element is used for bounds and `local` is omitted.                                 |
| `modifiers?`                 | `readonly DragModifier<Data>[]`                                                            | `[]`          | Modifiers applied in order to compute `DragEvent.movement` from the raw movement.                                                                                                                                                                                              |
| `disabled?`                  | `boolean \| (() => boolean)`                                                               | `false`       | Prevents new drags from starting while true. Checked on pointer down; a drag already in progress is not cancelled. A function is read on each pointer down.                                                                                                                    |
| `pointerTypes?`              | `readonly PointerType[] \| ((source: HTMLElement) => readonly PointerType[] \| undefined)` |               | Pointer types allowed to begin this drag. All pointer types are allowed by default. A function receives the source element (the handle, or the target itself) and is read on each pointer down, and when a source is attached to decide whether it needs `touch-action: none`. |
| `preventFocusOnPointerDown?` | `boolean \| (() => boolean)`                                                               | `false`       | Prevents native pointer focus while preserving the eventual click when no drag starts.                                                                                                                                                                                         |
| `onStart?`                   | `(event: DragEvent<Data>) => void`                                                         |               | Called once when the activation distance is passed, before the first `onMove`. If it throws, the drag is reset and the error is rethrown.                                                                                                                                      |
| `onMove?`                    | `(event: DragEvent<Data>) => void`                                                         |               | Called on every pointer move during a drag, including the move that starts it. Calls `preventDefault()` on the pointer event. If it throws, the drag is reset and the error is rethrown.                                                                                       |
| `onEnd?`                     | `(event: DragEvent<Data>) => void`                                                         |               | Called when the pointer is released after a drag started. The click that follows the release is suppressed. Not called when the pointer never passed the activation distance.                                                                                                  |
| `onCancel?`                  | `(event: DragEvent<Data>) => void`                                                         |               | Called when a started drag is aborted: `pointercancel`, lost pointer capture, or the source element detaching mid-drag. `controller.cancel()` does not call it.                                                                                                                |

### DragActivation

When a pointer press turns into a drag. Create one with `distance`.

| Member     | Type     | Default | Description                                                                                                   |
| ---------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `distance` | `number` |         | Pointer travel in CSS pixels required before the drag starts. When no activation is given the threshold is 5. |

### DragModifier<Data = unknown>

Transforms the proposed movement of a drag. Modifiers run in array order, each receiving the
previous one's result as `proposed` (the first receives the raw movement), and the final result
becomes `DragEvent.movement`. Return a new `Point`; do not mutate `proposed`.

```ts
type DragModifier<Data = unknown> = (context: {
	session: DragSession<Data>;
	proposed: Point;
	targetRect: DOMRect;
	surfaceRect?: DOMRect;
}) => Point;
```

### DragSession<Data = unknown>

State of the drag in progress, created when the activation distance is passed. Mutated in place as the pointer moves.

| Member       | Type     | Default | Description                                                                                                                                                          |
| ------------ | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pointerId`  | `number` |         | `pointerId` of the pointer driving the drag. Other pointers are ignored.                                                                                             |
| `data`       | `Data`   |         | The resolved `DraggableOptions.data`, read once when the drag starts.                                                                                                |
| `origin`     | `Point`  |         | Viewport position of the pointer at pointer down. Because the drag only starts after the activation distance, the first `totalDelta` already includes that distance. |
| `previous`   | `Point`  |         | Viewport position at the previous move event. Equals `origin` on the first event.                                                                                    |
| `current`    | `Point`  |         | Viewport position at the latest pointer event.                                                                                                                       |
| `delta`      | `Point`  |         | Movement since the previous event.                                                                                                                                   |
| `totalDelta` | `Point`  |         | Movement since `origin`, before modifiers.                                                                                                                           |
| `startedAt`  | `number` |         | `performance.now()` timestamp, in milliseconds, when the drag started.                                                                                               |

### Point

A position or offset in CSS pixels.

| Member | Type     | Default | Description                                    |
| ------ | -------- | ------- | ---------------------------------------------- |
| `x`    | `number` |         | Horizontal component, increasing to the right. |
| `y`    | `number` |         | Vertical component, increasing downwards.      |

### PointerType

Kind of device that a pointer event comes from, as in `PointerEvent.pointerType`.

```ts
type PointerType = 'mouse' | 'touch' | 'pen';
```

### DragEvent<Data = unknown>

Payload passed to the `onStart`, `onMove`, `onEnd` and `onCancel` callbacks.

| Member          | Type                | Default | Description                                                                                                                |
| --------------- | ------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `data`          | `Data`              |         | The resolved drag data; same as `session.data`.                                                                            |
| `session`       | `DragSession<Data>` |         | The live session. The same object is reused for the whole drag, so copy values you need to keep.                           |
| `coordinates`   | `DragCoordinates`   |         | Current pointer position in viewport, page and surface-local space.                                                        |
| `rawMovement`   | `Point`             |         | Total movement from the drag origin, before modifiers (`session.totalDelta`).                                              |
| `movement`      | `Point`             |         | Total movement from the drag origin after every modifier has run, in order. Apply this to the target, e.g. as a translate. |
| `source`        | `HTMLElement`       |         | The element that received the pointer: the handle, or the target itself when there are no handles.                         |
| `target`        | `HTMLElement`       |         | The element being dragged, registered with `controller.target` or `targetOnly`.                                            |
| `originalEvent` | `PointerEvent`      |         | The pointer event that triggered this callback.                                                                            |

### DragCoordinates

Pointer position in the coordinate spaces a drag handler may need.

| Member     | Type    | Default | Description                                                                                                                      |
| ---------- | ------- | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `viewport` | `Point` |         | Pointer position relative to the viewport (`clientX`/`clientY`).                                                                 |
| `page`     | `Point` |         | Pointer position relative to the document (`pageX`/`pageY`).                                                                     |
| `local?`   | `Point` |         | Pointer position relative to the top-left of the `surface` element. Only set when `DraggableOptions.surface` returns an element. |

### DraggableController

Handle returned by `createDraggable`. Attach `target` (and optionally `handle`) to elements with `{@attach}`.

| Member       | Type                      | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------ | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | `Attachment<HTMLElement>` |         | Registers the element being dragged and marks it `data-ui-draggable`. With no `handle` attached the whole target starts drags, except from interactive descendants such as buttons and inputs. While it is a pointer source that `pointerTypes` lets touch start, it gets inline `touch-action: none` (restored when it stops being one), so touch drags are not claimed by scrolling or zooming. While dragging it gets `data-ui-dragging`. Only one target is tracked at a time. |
| `targetOnly` | `Attachment<HTMLElement>` |         | Registers the manipulated element without making it a pointer source.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `handle`     | `Attachment<HTMLElement>` |         | Registers an element that starts drags (marked `data-ui-drag-handle`). While at least one handle is attached the target itself no longer starts drags. Handles may be attached before or after the target. A handle gets inline `touch-action: none` while attached, so it cannot be used to scroll or zoom by touch, unless `pointerTypes` excludes touch.                                                                                                                        |
| `cancel`     | `() => void`              |         | Silently abandons a drag in progress: clears dragging state and releases pointer capture without calling `onEnd` or `onCancel`. Does nothing when idle.                                                                                                                                                                                                                                                                                                                            |
| `destroy`    | `() => void`              |         | Cancels any drag, detaches all listeners and makes the controller inert. It cannot be reused; create a new one. Safe to call more than once.                                                                                                                                                                                                                                                                                                                                       |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Free

```svelte
<script lang="ts">
	import { createDraggable, type DraggableOptions } from '@tosic/uikit-svelte/attachments';

	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}
	const free = movable();
</script>

<div class="surface">
	<div class="card" style:translate="{free.card.x}px {free.card.y}px" {@attach free.drag.target}>
		Drag me
	</div>
</div>
```

### Activation distance

```svelte
<script lang="ts">
	import {
		createDraggable,
		distance,
		type DraggableOptions
	} from '@tosic/uikit-svelte/attachments';

	let started = $state(0);
	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}
	const delayed = movable({ activation: distance(24), onStart: () => (started += 1) });
</script>

<div class="surface">
	<button
		type="button"
		class="card"
		style:translate="{delayed.card.x}px {delayed.card.y}px"
		{@attach delayed.drag.target}
	>
		Click or drag 24px
	</button>
	<output>Drags started: {started}</output>
</div>
```

### Axis lock

```svelte
<script lang="ts">
	import {
		createDraggable,
		restrictToAxis,
		restrictToParent,
		type DraggableOptions
	} from '@tosic/uikit-svelte/attachments';

	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}
	const axis = movable({ modifiers: [restrictToAxis('horizontal'), restrictToParent()] });
</script>

<div class="surface">
	<div class="card" style:translate="{axis.card.x}px {axis.card.y}px" {@attach axis.drag.target}>
		Horizontal only
	</div>
</div>
```

### Snap to grid

```svelte
<script lang="ts">
	import {
		createDraggable,
		snapToGrid,
		type DraggableOptions
	} from '@tosic/uikit-svelte/attachments';

	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}
	const grid = movable({ modifiers: [snapToGrid(24)] });
</script>

<div class="surface grid">
	<div class="card" style:translate="{grid.card.x}px {grid.card.y}px" {@attach grid.drag.target}>
		{grid.card.x}, {grid.card.y}
	</div>
</div>
```

### Bounded by parent

```svelte
<script lang="ts">
	import {
		createDraggable,
		restrictToParent,
		type DraggableOptions
	} from '@tosic/uikit-svelte/attachments';

	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}
	const bounded = movable({ modifiers: [restrictToParent()] });
</script>

<div class="surface">
	<div
		class="card"
		style:translate="{bounded.card.x}px {bounded.card.y}px"
		{@attach bounded.drag.target}
	>
		Cannot leave
	</div>
</div>
```

### Snap within parent

```svelte
<script lang="ts">
	import {
		createDraggable,
		snapToGridInParent,
		type DraggableOptions
	} from '@tosic/uikit-svelte/attachments';

	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}
	const boundedGrid = movable({ modifiers: [snapToGridInParent(24)] });
</script>

<div class="surface grid">
	<div
		class="card"
		style:translate="{boundedGrid.card.x}px {boundedGrid.card.y}px"
		{@attach boundedGrid.drag.target}
	>
		{boundedGrid.card.x}, {boundedGrid.card.y}
	</div>
</div>
```
