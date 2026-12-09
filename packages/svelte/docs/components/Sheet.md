# Sheet

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/dialog`, `@tosic/uikit-svelte/sheet`, `@tosic/uikit-svelte`.

## API

### Sheet

A modal panel attached to one edge of the viewport, on the native `<dialog>` element opened with
`showModal()`: it sits in the top layer, makes the rest of the page inert, contains focus and
closes on Escape. It behaves exactly like Dialog; only the geometry differs.

`side` picks the edge (`start` and `end` follow the writing direction) and `size` the panel's
extent across it: its width on `start` and `end`, its height on `top` and `bottom`. Both are
exposed as `data-side` and `data-size`.

`title` (required) is the visible heading and names the sheet; `description` is connected with
`aria-describedby`. `body` and `footer` receive `close(returnValue)`, which closes at once, and
`requestClose(returnValue)`, which `onrequestclose` can veto. Escape and, with `closeOnOutside`, a
backdrop click take the veto path too. Unlike Dialog, `closeOnOutside` defaults to true.

Bind `open` to control the sheet, or render the control that opens it from `trigger`: put
`{@attach attachment}` on a real button. The attachment sets `aria-haspopup`, `aria-expanded` and
`aria-controls`, toggles the sheet on click and, with `restoreFocus`, gets focus back on close.

The consumer's `class` and every other attribute go to the `<dialog>` element.

Structural CSS only: the panel touches its edge, spans the other axis and scrolls its body. A
theme draws the surface, the backdrop and any slide-in from `[data-ui-sheet]`, its parts,
`data-side` and `data-size`.

**Example**

```svelte
<script lang="ts">
	import { Sheet } from '@tosic/uikit-svelte/sheet';
</script>

<Sheet side="start" size="small">
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Menu</button>
	{/snippet}
	{#snippet title()}Navigation{/snippet}
	{#snippet body()}<nav>...</nav>{/snippet}
</Sheet>
```

**Props:** `SheetProps`

### SheetSide

The edge a sheet is attached to. `start` and `end` follow the writing direction.

```ts
type SheetSide = 'start' | 'end' | 'top' | 'bottom';
```

### SheetSize

Preset panel extent across the sheet's side, exposed as `data-size`.

```ts
type SheetSize = 'small' | 'medium' | 'large' | 'full';
```

### SheetProps

Props of `Sheet`.

| Member            | Type                                       | Default    | Description                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id?`             | `string`                                   |            | The dialog's id. Generated when omitted; related ids derive from it.                                                                                                                                                                                                                                                          |
| `trigger?`        | `Snippet<[DialogTriggerProps]>`            |            | Renders the control that opens the dialog, before the `<dialog>` element. Apply `{@attach attachment}` to a real button.                                                                                                                                                                                                      |
| `open?`           | `boolean`                                  | `false`    | Bindable open state. Set it to open or close the dialog from outside.                                                                                                                                                                                                                                                         |
| `closeOnEscape?`  | `boolean`                                  | `true`     | Lets Escape close the dialog. When false, Escape is ignored.                                                                                                                                                                                                                                                                  |
| `closeOnOutside?` | `boolean`                                  | `false`    | Requests a close when the backdrop is clicked.                                                                                                                                                                                                                                                                                |
| `restoreFocus?`   | `boolean`                                  | `true`     | Returns focus on close: to the trigger when one opened the dialog, otherwise to the element that had focus before opening. Focus an `onclose` handler sets is overwritten a tick later. When false, focus is left to the browser, which returns it to the element focused before opening; use `onclose` to move it elsewhere. |
| `preventScroll?`  | `boolean`                                  | `true`     | Locks document scrolling while open; nested dialogs share one lock.                                                                                                                                                                                                                                                           |
| `onopenchange?`   | `(event: DialogOpenChangeEvent) => void`   |            | Called after the dialog opened, or closed through a source the component saw.                                                                                                                                                                                                                                                 |
| `onrequestclose?` | `(event: DialogCloseRequestEvent) => void` |            | Called before an Escape, outside or `requestClose` close; `preventDefault()` keeps it open.                                                                                                                                                                                                                                   |
| `onclose?`        | `(event: DialogCloseEvent) => void`        |            | Called once after the dialog closed.                                                                                                                                                                                                                                                                                          |
| `title`           | `SnippetOrLabel`                           |            | Required visible heading, rendered in an `<h2>`; it names the sheet.                                                                                                                                                                                                                                                          |
| `description?`    | `SnippetOrLabel`                           |            | Supporting text in a `<p>`; it describes the sheet through `aria-describedby`.                                                                                                                                                                                                                                                |
| `body`            | `Snippet<[DialogContentProps]>`            |            | Main content, the scrolling region of the sheet.                                                                                                                                                                                                                                                                              |
| `footer?`         | `Snippet<[DialogContentProps]>`            |            | Actions, rendered after the body.                                                                                                                                                                                                                                                                                             |
| `side?`           | `SheetSide`                                | `'end'`    | The edge the sheet slides in from, exposed as `data-side`.                                                                                                                                                                                                                                                                    |
| `size?`           | `SheetSize`                                | `'medium'` | Preset panel extent, exposed as `data-size`: the width of a `start` or `end` sheet, the height of a `top` or `bottom` one. `full` fills the viewport.                                                                                                                                                                         |

Also takes every member of `DialogNativeProps`.

### DialogNativeProps

Native dialog attributes a Dialog forwards to its `<dialog>`; `class` goes there too.

Also takes every `HTMLAttributes<HTMLDialogElement>` member except `children`, `id`, `title`, `open`, `role`, `tabindex`, `closedby`, `onclose`, `oncancel`, `onclick`, `onkeydown`, `aria-label`, `aria-labelledby`, `aria-describedby`.

### DialogBehaviorProps

Behaviour shared by Dialog and the components built on it.

| Member            | Type                                       | Default | Description                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id?`             | `string`                                   |         | The dialog's id. Generated when omitted; related ids derive from it.                                                                                                                                                                                                                                                          |
| `trigger?`        | `Snippet<[DialogTriggerProps]>`            |         | Renders the control that opens the dialog, before the `<dialog>` element. Apply `{@attach attachment}` to a real button.                                                                                                                                                                                                      |
| `open?`           | `boolean`                                  | `false` | Bindable open state. Set it to open or close the dialog from outside.                                                                                                                                                                                                                                                         |
| `closeOnEscape?`  | `boolean`                                  | `true`  | Lets Escape close the dialog. When false, Escape is ignored.                                                                                                                                                                                                                                                                  |
| `closeOnOutside?` | `boolean`                                  | `false` | Requests a close when the backdrop is clicked.                                                                                                                                                                                                                                                                                |
| `restoreFocus?`   | `boolean`                                  | `true`  | Returns focus on close: to the trigger when one opened the dialog, otherwise to the element that had focus before opening. Focus an `onclose` handler sets is overwritten a tick later. When false, focus is left to the browser, which returns it to the element focused before opening; use `onclose` to move it elsewhere. |
| `preventScroll?`  | `boolean`                                  | `true`  | Locks document scrolling while open; nested dialogs share one lock.                                                                                                                                                                                                                                                           |
| `onopenchange?`   | `(event: DialogOpenChangeEvent) => void`   |         | Called after the dialog opened, or closed through a source the component saw.                                                                                                                                                                                                                                                 |
| `onrequestclose?` | `(event: DialogCloseRequestEvent) => void` |         | Called before an Escape, outside or `requestClose` close; `preventDefault()` keeps it open.                                                                                                                                                                                                                                   |
| `onclose?`        | `(event: DialogCloseEvent) => void`        |         | Called once after the dialog closed.                                                                                                                                                                                                                                                                                          |

### DialogTriggerProps

What the `trigger` snippet receives.

| Member       | Type                      | Default | Description                                                                                                                                                                                                                                                                                   |
| ------------ | ------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attachment` | `Attachment<HTMLElement>` |         | Attach to the one real button that opens the dialog with `{@attach attachment}`. It sets `aria-haspopup`, `aria-expanded` and `aria-controls`, gives the button an id when it has none, toggles the dialog on click, and returns focus to the button on close unless `restoreFocus` is false. |
| `open`       | `boolean`                 |         | Whether the dialog is open.                                                                                                                                                                                                                                                                   |

### DialogOpenChangeEvent

Payload of `onopenchange`.

| Member   | Type                     | Default | Description                |
| -------- | ------------------------ | ------- | -------------------------- |
| `open`   | `boolean`                |         | The new state.             |
| `source` | `DialogOpenChangeSource` |         | What caused the change.    |
| `dialog` | `HTMLDialogElement`      |         | The native dialog element. |

### DialogOpenChangeSource

What opened or closed a dialog. `native` is a close the browser started, such as `<form method="dialog">`.

```ts
type DialogOpenChangeSource = 'trigger' | 'programmatic' | 'escape' | 'outside' | 'native';
```

### DialogCloseRequestEvent

Payload of `onrequestclose`, sent before Escape, an outside click or `requestClose` closes the dialog.

| Member             | Type                                      | Default | Description                                       |
| ------------------ | ----------------------------------------- | ------- | ------------------------------------------------- |
| `source`           | `'programmatic' \| 'escape' \| 'outside'` |         | What asked for the close.                         |
| `returnValue`      | `string`                                  |         | The value the close would carry as `returnValue`. |
| `dialog`           | `HTMLDialogElement`                       |         | The native dialog element.                        |
| `defaultPrevented` | `boolean`                                 |         | True once `preventDefault` was called.            |
| `preventDefault`   | `() => void`                              |         | Keeps the dialog open.                            |

### DialogCloseEvent

Payload of `onclose`, sent once after the native dialog has closed.

| Member        | Type                     | Default | Description                                                                             |
| ------------- | ------------------------ | ------- | --------------------------------------------------------------------------------------- |
| `source`      | `DialogOpenChangeSource` |         | What caused the close.                                                                  |
| `returnValue` | `string`                 |         | The native `returnValue`: what was passed to `close`, or a submitting button's `value`. |
| `dialog`      | `HTMLDialogElement`      |         | The native dialog element.                                                              |

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### DialogContentProps

What the `body` and `footer` snippets receive.

| Member         | Type                             | Default | Description                                                                         |
| -------------- | -------------------------------- | ------- | ----------------------------------------------------------------------------------- |
| `close`        | `(returnValue?: string) => void` |         | Closes immediately with an optional `returnValue`; `onrequestclose` cannot veto it. |
| `requestClose` | `(returnValue?: string) => void` |         | Asks to close with an optional `returnValue`; `onrequestclose` can veto it.         |

## Examples

### Sides

```svelte
<script lang="ts">
	import { Sheet } from '@tosic/uikit-svelte/sheet';

	const sides: SheetSide[] = ['start', 'end', 'top', 'bottom'];
</script>

{#each sides as side (side)}
	<Sheet {side} title="{side} sheet">
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>{side}</button>
		{/snippet}
		{#snippet description()}Attached to the {side} edge.{/snippet}
		{#snippet body()}
			<p>Start and end follow the writing direction.</p>
		{/snippet}
	</Sheet>
{/each}
```

### Sizes

```svelte
<script lang="ts">
	import { Sheet } from '@tosic/uikit-svelte/sheet';

	const sizes: SheetSize[] = ['small', 'medium', 'large'];
</script>

{#each sizes as size (size)}
	<Sheet {size} title="{size} sheet" body={sizeBody}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>{size}</button>
		{/snippet}
	</Sheet>
{/each}

{#snippet sizeBody()}The extent across the side is a preset.{/snippet}
```

### Controlled with bind:open

```svelte
<script lang="ts">
	import { Sheet } from '@tosic/uikit-svelte/sheet';

	let open = $state(false);
</script>

<button type="button" onclick={() => (open = true)}>Open filters</button>
<p>open: {open}</p>
<Sheet bind:open side="start" title="Filters" body={filtersBody}>
	{#snippet footer({ close })}
		<button type="button" onclick={() => close('cancel')}>Cancel</button>
		<button type="button" onclick={() => close('apply')}>Apply</button>
	{/snippet}
</Sheet>

{#snippet filtersBody()}<label>Account <input value="Everyday account" /></label>{/snippet}
```
