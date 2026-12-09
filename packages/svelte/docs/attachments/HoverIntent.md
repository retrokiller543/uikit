# HoverIntent

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### createHoverIntent

Creates a delayed hover and focus controller for tooltips, hover cards and similar layers.

Attach `trigger` to the element that starts the interaction and `content` to the layer that
should stay open while hovered or focused. Moving between them keeps it open as long as the
pointer or focus re-enters within `closeDelay`. It opens after `openDelay` once any region is
hovered or focused, and closes `closeDelay` after every region is left. Removing an attached
element also schedules a close check. Call `destroy()` when finished.

```ts
function createHoverIntent(options: HoverIntentOptions): HoverIntentController;
```

### HoverIntentOptions

Options for `createHoverIntent`. Delay and pointer type options are read once when the controller is created.

| Option          | Type                | Default            | Description                                                                                                                  |
| --------------- | ------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `onOpen`        | `() => void`        |                    | Called when the interaction opens, after `openDelay` or from `show()`. Not called while already open.                        |
| `onClose`       | `() => void`        |                    | Called when the interaction closes, after `closeDelay` or from `hide()`. Only called if it was open.                         |
| `openDelay?`    | `number`            | `150`              | Delay before opening after pointer entry, in milliseconds.                                                                   |
| `closeDelay?`   | `number`            | `100`              | Delay before closing after pointer and focus leave every attached region.                                                    |
| `includeFocus?` | `boolean`           | `true`             | Keeps the interaction open while focus is within an attached region.                                                         |
| `pointerTypes?` | `readonly string[]` | `['mouse', 'pen']` | Pointer types allowed to activate hover intent.                                                                              |
| `disabled?`     | `boolean`           | `false`            | Prevents opening while true, by pointer, focus or `show()`. Read live, so it can change over time; closing is still allowed. |

### HoverIntentController

Controller returned by `createHoverIntent`.

| Member    | Type                      | Default | Description                                                                                                                                                 |
| --------- | ------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger` | `Attachment<HTMLElement>` |         | Attach to the element that begins the hover interaction.                                                                                                    |
| `content` | `Attachment<HTMLElement>` |         | Attach to interactive content that should participate in pointer and focus handoff.                                                                         |
| `open`    | `boolean`                 |         | Whether the interaction is currently open. Updated synchronously before `onOpen` and `onClose` run.                                                         |
| `show`    | `() => void`              |         | Opens immediately, skipping `openDelay` and cancelling any pending timers. Does nothing when disabled, destroyed or already open.                           |
| `hide`    | `() => void`              |         | Closes immediately, skipping `closeDelay` and cancelling pending timers, even if the pointer or focus is still inside a region. Does nothing when not open. |
| `destroy` | `() => void`              |         | Closes if open, clears timers and detaches all regions. Later attachments do nothing and `show()` is ignored. Safe to call more than once.                  |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Trigger and content handoff

```svelte
<script lang="ts">
	import { createHoverIntent } from '@tosic/uikit-svelte/attachments';

	let open = $state(false);
	const intent = createHoverIntent({ onOpen: () => (open = true), onClose: () => (open = false) });
</script>

<div class="anchor">
	<button type="button" aria-expanded={open} {@attach intent.trigger}>Inspect symbol</button>
	{#if open}
		<div class="card" {@attach intent.content}>
			<code>fn parse_offset(input: &str) -&gt; Offset</code>
			<a href="#references">4 references</a>
		</div>
	{/if}
</div>
```
