# Popover

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/floating`, `@tosic/uikit-svelte/popover`.

## API

### Popover

An anchored, non-modal `role="dialog"` for interactive supplementary content such as a compact
picker, inspector or rich disclosure. Use Menu for menu semantics, the `tooltip` attachment for a
plain text hint, and Dialog when the background must become inert.

`trigger` and `content` are required snippets. Render one real focusable control from `trigger`
and apply `{@attach attachment}` to it. The attachment only registers the control: it is the
anchor, and it gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and an `id` if
it had none, which names the panel. It installs no click, hover, focus or timing policy; the
consumer wires the supplied `show`, `close` and `toggle` to the events it wants.

The panel is one element, the component's root `data-ui-popover`, rendered in place right after
the trigger and shown in the top layer by the native Popover API, so Tab leaves the trigger into
the panel. It is the `role="dialog"` element, with `tabindex="-1"`, and is named by the trigger
unless you pass `aria-label` or `aria-labelledby`. The consumer's `class`, ARIA and every other
attribute go to it; `id` and `role` are the component's. It also carries the floating layer's
attributes: `data-ui-floating-layer`, `data-kind="popover"`, `data-placement` for the side used
and `data-ready` once positioned, and `popover` (`auto`, or `manual` when `closeOnOutside` is off). Its content sits in a scrolling `data-ui-floating-content`
child, so the panel stays inside the viewport when its content is tall.

With `autoFocus`, when the panel opens from the trigger, focus moves to the content's
`[autofocus]` element, else its first focusable element, else the panel itself. That applies when
focus is in the trigger, or in `<body>` because the browser (Safari) does not focus a clicked
button. It does not trap focus or inert the page; with `closeOnOutside`, moving focus to an element outside
the panel and the trigger closes it.

Escape, a press outside and focus moving outside close the panel, and `onopenchange`
reports source `'escape'` or `'outside'`. A press on the trigger toggles, as its click handler
decides. Whenever the panel closes with focus inside, focus returns to the trigger, whoever
closed it (Escape, `close()`, the parent setting `open` or `disabled`), except after an outside
press or focus moving outside. `closeOnEscape` and `closeOnOutside` switch those paths off independently, and `bind:open`
makes the state external. A popover opened inside another popover's panel keeps the outer one
open, and Escape closes only the innermost.

**Example**

```svelte
<script lang="ts">
	import { Popover } from '@tosic/uikit-svelte/popover';

	let open = $state(false);
</script>

<Popover bind:open placement="bottom-right">
	{#snippet trigger({ attachment, toggle })}
		<button type="button" onclick={toggle} {@attach attachment}>Account details</button>
	{/snippet}
	{#snippet content({ close })}
		<p>Available balance: $1,240</p>
		<button type="button" onclick={close}>Done</button>
	{/snippet}
</Popover>
```

**Props:** `PopoverProps`

### PopoverOpenChangeEvent

The change `onopenchange` reports.

| Member    | Type                      | Default | Description                                                                                         |
| --------- | ------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `open`    | `boolean`                 |         | The disclosure state after the change.                                                              |
| `source`  | `PopoverOpenChangeSource` |         | What caused the change: the trigger's controls, the content's controls, Escape or an outside press. |
| `trigger` | `HTMLElement`             |         | The element the `attachment` was applied to.                                                        |

### PopoverOpenChangeSource

What opened or closed a `Popover`.

```ts
type PopoverOpenChangeSource = 'trigger' | 'content' | 'escape' | 'outside';
```

### PopoverProps

Props of `Popover`.

| Member             | Type                                      | Default    | Description                                                                                                                                                                                                                |
| ------------------ | ----------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger`          | `Snippet<[PopoverTriggerState]>`          |            | Renders the one real, focusable trigger control, with `{@attach attachment}` applied to it. The consumer wires `show`, `close` or `toggle` to the events it chooses.                                                       |
| `content`          | `Snippet<[PopoverContentState]>`          |            | Renders the panel's content. Interactive content is welcome.                                                                                                                                                               |
| `open?`            | `boolean`                                 | `false`    | Whether the panel is shown; bindable.                                                                                                                                                                                      |
| `disabled?`        | `boolean`                                 | `false`    | Hides the panel and refuses to open it.                                                                                                                                                                                    |
| `placement?`       | `FloatingPlacement`                       | `'bottom'` | Preferred side or corner of the trigger. The panel flips or shifts to stay in the viewport.                                                                                                                                |
| `offset?`          | `number`                                  | `8`        | Distance between the trigger and the panel, in pixels.                                                                                                                                                                     |
| `viewportPadding?` | `number`                                  | `8`        | Minimum distance between the panel and the viewport edge, in pixels.                                                                                                                                                       |
| `autoFocus?`       | `boolean`                                 | `true`     | Moves focus into the panel when it opens from the trigger: to its `[autofocus]` element, else its first focusable element, else the panel.                                                                                 |
| `closeOnEscape?`   | `boolean`                                 | `true`     | Closes the panel on Escape; focus returns to the trigger.                                                                                                                                                                  |
| `closeOnOutside?`  | `boolean`                                 | `true`     | Closes the panel when a pointer press lands outside it or focus moves to an element outside the panel and the trigger. A press on the trigger is left to the trigger's own handler, so it toggles. Off, neither closes it. |
| `onopenchange?`    | `(event: PopoverOpenChangeEvent) => void` |            | Called after the user or the snippets' controls change `open`; not called when the parent changes it.                                                                                                                      |

Also takes every member of `NativePanelProps`.

### NativePanelProps

Native `<div>` attributes, minus those the popover owns. They go to the panel, the `data-ui-popover` dialog element.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `content`, `onchange`, `id`, `role`, `tabindex`, `popover`.

### PopoverTriggerState

What the `trigger` snippet receives.

| Member       | Type                      | Default | Description                                                                                              |
| ------------ | ------------------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `attachment` | `Attachment<HTMLElement>` |         | Apply to the trigger control with `{@attach attachment}`: registers it as the anchor and wires its ARIA. |
| `open`       | `boolean`                 |         | Whether the panel is shown.                                                                              |
| `show`       | `() => void`              |         | Opens the panel, reporting source `'trigger'`.                                                           |
| `close`      | `() => void`              |         | Closes the panel, reporting source `'trigger'`.                                                          |
| `toggle`     | `() => void`              |         | Flips the panel, reporting source `'trigger'`.                                                           |

### PopoverContentState

What the `content` snippet receives.

| Member   | Type         | Default | Description                                                                      |
| -------- | ------------ | ------- | -------------------------------------------------------------------------------- |
| `open`   | `boolean`    |         | Whether the panel is shown.                                                      |
| `show`   | `() => void` |         | Opens the panel, reporting source `'content'`; for hover handoff into the panel. |
| `close`  | `() => void` |         | Closes the panel and reports source `'content'`; focus returns to the trigger.   |
| `toggle` | `() => void` |         | Flips the panel, reporting source `'content'`.                                   |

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

### Default

```svelte
<script>
	import { Popover } from '@tosic/uikit-svelte/popover';
</script>

<div class="stage">
	<Popover>
		{#snippet trigger({ attachment, toggle })}
			<button type="button" onclick={toggle} {@attach attachment}>Account details</button>
		{/snippet}
		{#snippet content({ close })}
			<div class="panel">
				<p>Available balance: $1,240</p>
				<button type="button" onclick={close}>Done</button>
			</div>
		{/snippet}
	</Popover>
</div>
```

### Bound open

```svelte
<script lang="ts">
	import { Popover } from '@tosic/uikit-svelte/popover';

	let open = $state(false);
	let pressedOpen: boolean | undefined;
</script>

<div class="stage">
	<div class="row">
		<Popover bind:open>
			{#snippet trigger({ attachment, toggle })}
				<button type="button" onclick={toggle} {@attach attachment}>Filters</button>
			{/snippet}
			{#snippet content({ close })}
				<div class="panel">
					<label><input type="checkbox" /> Only unread</label>
					<button type="button" onclick={close}>Apply</button>
				</div>
			{/snippet}
		</Popover>
		<!-- A press outside closes an open panel before this click lands, so the toggle reads
			the state from when the press started. -->
		<button
			type="button"
			onpointerdown={() => (pressedOpen = open)}
			onclick={() => {
				open = !(pressedOpen ?? open);
				pressedOpen = undefined;
			}}
		>
			{open ? 'Close from outside' : 'Open from outside'}
		</button>
	</div>
	<p>open: {open}</p>
</div>
```

### Placements

```svelte
<script lang="ts">
	import { Popover } from '@tosic/uikit-svelte/popover';

	const placements = ['top', 'right', 'bottom', 'left', 'bottom-right'] as const;
</script>

<div class="stage">
	<div class="row">
		{#each placements as placement (placement)}
			<Popover {placement}>
				{#snippet trigger({ attachment, toggle })}
					<button type="button" onclick={toggle} {@attach attachment}>{placement}</button>
				{/snippet}
				{#snippet content()}
					<p class="panel">Opens {placement}</p>
				{/snippet}
			</Popover>
		{/each}
	</div>
</div>
```

### Change callback

```svelte
<script lang="ts">
	import { Popover, type PopoverOpenChangeEvent } from '@tosic/uikit-svelte/popover';

	let events = $state<string[]>([]);
	function record(event: PopoverOpenChangeEvent) {
		events = [`${event.open ? 'opened' : 'closed'} by ${event.source}`, ...events];
	}
</script>

<div class="stage">
	<Popover onopenchange={record}>
		{#snippet trigger({ attachment, toggle })}
			<button type="button" onclick={toggle} {@attach attachment}>Account details</button>
		{/snippet}
		{#snippet content({ close })}
			<div class="panel">
				<p>Press Escape, click outside, or:</p>
				<button type="button" onclick={close}>Close</button>
			</div>
		{/snippet}
	</Popover>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Without automatic dismissal

```svelte
<script>
	import { Popover } from '@tosic/uikit-svelte/popover';
</script>

<div class="stage">
	<Popover closeOnEscape={false} closeOnOutside={false}>
		{#snippet trigger({ attachment, toggle })}
			<button type="button" onclick={toggle} {@attach attachment}>Pinned note</button>
		{/snippet}
		{#snippet content({ close })}
			<div class="panel">
				<p>Only the button closes this.</p>
				<button type="button" onclick={close}>Dismiss</button>
			</div>
		{/snippet}
	</Popover>
</div>
```
