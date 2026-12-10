# Tooltip

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`, `@tosic/uikit-svelte/floating`.

## API

### tooltip

Attaches a tooltip to an element. It opens after `openDelay` when the element is hovered or
receives focus (including a focused descendant), and closes after `closeDelay` once the
pointer and focus have left both the trigger and the tooltip, so the pointer can move onto it.
Escape closes it until the next hover or focus change, and that keydown is cancelled so it doesn't
also close an enclosing popover or dialog; with no tooltip shown, Escape is left alone. While
shown, the tooltip is a manual popover in the top layer, appended to the trigger's nearest open
popover or `<dialog>` (so pressing it doesn't light-dismiss that popover, and a modal dialog
doesn't make it inert) or else to the document body, with `role="tooltip"`,
`data-ui-floating-layer` and `data-kind="tooltip"`, and it is referenced from
the trigger's `aria-describedby` (existing ids are kept). Options are read once when the
attachment runs, and an empty string or `disabled: true` attaches nothing; recreate the
attachment to change them. Detaching removes the tooltip and listeners.

Pass the content directly with an optional config, or one options object.
Attaches a tooltip configured entirely by one options object. See the string-or-snippet overload for behaviour.

```ts
function tooltip(
	content: TooltipContent,
	config?: TooltipConfig | undefined
): Attachment<HTMLElement>;
function tooltip(options: TooltipOptions): Attachment<HTMLElement>;
```

**Example**

```svelte
<button {@attach tooltip('Save changes', { placement: 'bottom' })}>Save</button>
<button {@attach tooltip({ content: richSnippet, openDelay: 0 })}>Help</button>
```

### TooltipContent

Tooltip body: a plain string (rendered as escaped text) or a snippet for rich, non-interactive content.

```ts
type TooltipContent = string | Snippet;
```

### TooltipConfig

Every `TooltipOptions` field except `content`, for the `tooltip(content, config)` form.

| Member             | Type               | Default   | Description                                                                             |
| ------------------ | ------------------ | --------- | --------------------------------------------------------------------------------------- |
| `disabled?`        | `boolean`          | `false`   | Prevents the tooltip from opening while retaining the attachment.                       |
| `placement?`       | `TooltipPlacement` | `'top'`   | Preferred side or diagonal corner. The tooltip flips or shifts to stay in the viewport. |
| `openDelay?`       | `number`           | `400`     | Delay before showing the tooltip, in milliseconds.                                      |
| `closeDelay?`      | `number`           | `80`      | Delay before hiding the tooltip, in milliseconds.                                       |
| `offset?`          | `number`           | `8`       | Distance between the trigger and tooltip, in pixels.                                    |
| `viewportPadding?` | `number`           | `8`       | Minimum distance from the viewport edge, in pixels.                                     |
| `maxWidth?`        | `number \| string` | `'20rem'` | Maximum tooltip width as a CSS length or pixel value.                                   |

### TooltipOptions

Full options object accepted by `tooltip`.

| Option             | Type               | Default   | Description                                                                             |
| ------------------ | ------------------ | --------- | --------------------------------------------------------------------------------------- |
| `content`          | `TooltipContent`   |           | Text or a snippet containing rich, non-interactive tooltip content.                     |
| `placement?`       | `TooltipPlacement` | `'top'`   | Preferred side or diagonal corner. The tooltip flips or shifts to stay in the viewport. |
| `openDelay?`       | `number`           | `400`     | Delay before showing the tooltip, in milliseconds.                                      |
| `closeDelay?`      | `number`           | `80`      | Delay before hiding the tooltip, in milliseconds.                                       |
| `offset?`          | `number`           | `8`       | Distance between the trigger and tooltip, in pixels.                                    |
| `viewportPadding?` | `number`           | `8`       | Minimum distance from the viewport edge, in pixels.                                     |
| `maxWidth?`        | `number \| string` | `'20rem'` | Maximum tooltip width as a CSS length or pixel value.                                   |
| `disabled?`        | `boolean`          | `false`   | Prevents the tooltip from opening while retaining the attachment.                       |

### TooltipPlacement

Preferred side or corner of the trigger the tooltip appears on.

```ts
type TooltipPlacement = FloatingPlacement;
```

### FloatingPlacement

A side or a corner placement relative to the anchor.

```ts
type FloatingPlacement = FloatingSide | FloatingCorner;
```

### FloatingSide

Edge of the anchor a layer is placed against.

```ts
type FloatingSide = 'top' | 'right' | 'bottom' | 'left';
```

### FloatingCorner

Diagonal placement: outside the named corner of the anchor, touching neither axis centre.

```ts
type FloatingCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
```

## Examples

### Playground

```svelte
<script>
	import { tooltip } from '@tosic/uikit-svelte/attachments';
</script>

<button
	type="button"
	{@attach tooltip({
		content: 'The cleared total across all connected accounts.',
		placement: 'top',
		openDelay: 400,
		closeDelay: 80,
		disabled: false
	})}
>
	Account balance
</button>
```

### Rich content

```svelte
<script>
	import { tooltip } from '@tosic/uikit-svelte/attachments';
</script>

<div class="example">
	<button
		type="button"
		{@attach tooltip({ content: balanceSummary, placement: 'right', openDelay: 150 })}
	>
		Available balance
	</button>
	<p>The tooltip renders a snippet, so it can hold any non-interactive markup.</p>
</div>

{#snippet balanceSummary()}<span class="summary">
		<span class="eyebrow">Available balance</span>
		<strong>$12,480.32</strong>
		<span class="meta">Updated 2 minutes ago</span>
	</span>{/snippet}
```

### Placements

```svelte
<script lang="ts">
	import { tooltip, type TooltipPlacement } from '@tosic/uikit-svelte/attachments';

	const placements = [
		'top-left',
		'top',
		'top-right',
		'left',
		'right',
		'bottom-left',
		'bottom',
		'bottom-right'
	] satisfies TooltipPlacement[];
</script>

<div class="placements">
	{#each placements as placement (placement)}
		<button
			type="button"
			style:grid-area={placement}
			{@attach tooltip(`Preferred placement: ${placement}`, { placement, openDelay: 0 })}
		>
			{placement}
		</button>
	{/each}
</div>
```

### Viewport collision

```svelte
<script>
	import { tooltip } from '@tosic/uikit-svelte/attachments';
</script>

<div class="collision">
	<button
		type="button"
		{@attach tooltip('There is no room above, so this tooltip flips below its trigger.', {
			placement: 'top',
			openDelay: 0
		})}
	>
		Preferred top, rendered where it fits
	</button>
</div>
```
