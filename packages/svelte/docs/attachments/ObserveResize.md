# ObserveResize

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### observeResize

Calls `callback` with the element's size now and whenever it changes.

The browser reports the initial size shortly after mount, so `immediate` is only needed to get
a synchronous first value (taken from `getBoundingClientRect()`, so it ignores `box` and includes transforms).
Throws when `ResizeObserver` is unavailable, so only attach it in the
browser. Cleanup disconnects the observer.

```ts
function observeResize(
	callback: (observation: ResizeObservation) => void,
	options?: ObserveResizeOptions
): Attachment<Element>;
```

**Example**

```svelte
<div {@attach observeResize(({ width }) => (w = width))} />
```

### ResizeObservation

Size report passed to the `observeResize` callback. All sizes are CSS pixels for the observed `box`.

| Member       | Type                       | Default | Description                                                                  |
| ------------ | -------------------------- | ------- | ---------------------------------------------------------------------------- |
| `target`     | `Element`                  |         | The observed element.                                                        |
| `width`      | `number`                   |         | Physical width. In vertical writing modes this is the block size.            |
| `height`     | `number`                   |         | Physical height. In vertical writing modes this is the inline size.          |
| `inlineSize` | `number`                   |         | Size along the inline axis (the text direction), regardless of writing mode. |
| `blockSize`  | `number`                   |         | Size along the block axis, regardless of writing mode.                       |
| `box`        | `ResizeObserverBoxOptions` |         | The box model that was measured, as passed in the options.                   |
| `entry?`     | `ResizeObserverEntry`      |         | The raw browser entry. Absent on the synchronous `immediate` report.         |

### ObserveResizeOptions

Options for `observeResize`.

| Option       | Type                       | Default         | Description                                                                            |
| ------------ | -------------------------- | --------------- | -------------------------------------------------------------------------------------- |
| `box?`       | `ResizeObserverBoxOptions` | `'content-box'` | Which box to measure: `'content-box'`, `'border-box'` or `'device-pixel-content-box'`. |
| `immediate?` | `boolean`                  | `false`         | Reports the current bounding rectangle synchronously before observing.                 |
| `disabled?`  | `boolean`                  | `false`         | Skips the attachment when true. Read when the element mounts.                          |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Element size

```svelte
<script lang="ts">
	import { observeResize } from '@tosic/uikit-svelte/attachments';

	let size = $state({ width: 0, height: 0 });
</script>

<div class="stack">
	<div
		class="resizable"
		{@attach observeResize(
			({ width, height }) => (size = { width: Math.round(width), height: Math.round(height) }),
			{ immediate: true }
		)}
	>
		Drag the corner to resize
	</div>
	<output>{size.width} × {size.height}px</output>
</div>
```
