# Autofocus

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### autofocus

Focuses the element it is attached to shortly after it mounts.

Focus is deferred (a microtask, or `delay` milliseconds) and skipped if the element was
detached or the attachment cleaned up in the meantime. Cleanup cancels a pending focus; it does
not restore previous focus. The element must be focusable (a native control or one with
`tabindex`).

```ts
function autofocus(options?: AutofocusOptions): Attachment<HTMLElement>;
```

**Example**

```svelte
<input {@attach autofocus({ select: true })} />
```

### AutofocusOptions

Options for `autofocus`.

| Option           | Type      | Default | Description                                                                                                                                                                             |
| ---------------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `select?`        | `boolean` | `false` | Selects text after focusing inputs or textareas.                                                                                                                                        |
| `preventScroll?` | `boolean` | `true`  | Prevents focus from scrolling the element into view.                                                                                                                                    |
| `delay?`         | `number`  | `0`     | Delay before focusing. Zero defers to a microtask.                                                                                                                                      |
| `disabled?`      | `boolean` |         | Skips the attachment entirely when true: nothing is focused and no timer is scheduled. Read when the element mounts, so changing it later has no effect on an already attached element. |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Focus on mount

```svelte
<script lang="ts">
	import { autofocus } from '@tosic/uikit-svelte/attachments';

	let editing = $state(false);
</script>

<div class="row">
	<button type="button" onclick={() => (editing = !editing)}>
		{editing ? 'Done' : 'Rename account'}
	</button>
	{#if editing}
		<input aria-label="Account name" value="Household" {@attach autofocus({ select: true })} />
	{/if}
</div>
```
