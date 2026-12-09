# FocusWithin

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### focusWithin

Reports when keyboard focus enters or leaves the element's subtree, like CSS `:focus-within`.

Callbacks fire only on transitions, so moving focus between descendants is silent. The initial
state is taken from `document.activeElement` at mount and is not reported. Listeners are
removed on cleanup; no final callback is made.

```ts
function focusWithin(options: FocusWithinOptions): Attachment<HTMLElement>;
```

**Example**

```svelte
<div {@attach focusWithin({ onChange: ({ within }) => (open = within) })}>...</div>
```

### FocusWithinOptions

Options for `focusWithin`.

| Option      | Type                                  | Default | Description                                                                                       |
| ----------- | ------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `onChange?` | `(change: FocusWithinChange) => void` |         | Called on every transition, in both directions, before `onEnter` or `onLeave`.                    |
| `onEnter?`  | `(change: FocusWithinChange) => void` |         | Called when focus moves from outside the subtree to inside it.                                    |
| `onLeave?`  | `(change: FocusWithinChange) => void` |         | Called when focus leaves the subtree entirely. Moving focus between descendants does not fire it. |
| `disabled?` | `boolean`                             | `false` | Skips the attachment when true. Read when the element mounts.                                     |

### FocusWithinChange

Payload delivered when focus enters or leaves the attached element's subtree.

| Member          | Type                  | Default | Description                                                                                                     |
| --------------- | --------------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `within`        | `boolean`             |         | True when focus moved into the element or one of its descendants, false when it left.                           |
| `element`       | `HTMLElement`         |         | The element `focusWithin` is attached to.                                                                       |
| `relatedTarget` | `EventTarget \| null` |         | The element gaining focus (on leave) or losing it (on enter), or null when unknown, e.g. the window lost focus. |
| `event`         | `FocusEvent`          |         | The underlying `focusin` or `focusout` event.                                                                   |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Subtree focus

```svelte
<script lang="ts">
	import { focusWithin } from '@tosic/uikit-svelte/attachments';

	let inside = $state(false);
	let transitions = $state(0);
</script>

<fieldset
	class:inside
	{@attach focusWithin({
		onChange: (change) => {
			inside = change.within;
			transitions += 1;
		}
	})}
>
	<legend>Full name</legend>
	<input aria-label="Given name" />
	<input aria-label="Family name" />
	<output>{inside ? 'Focus inside' : 'Focus outside'} · {transitions} changes</output>
</fieldset>
```
