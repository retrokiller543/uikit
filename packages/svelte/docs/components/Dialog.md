# Dialog

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/dialog`, `@tosic/uikit-svelte`.

## API

### Dialog

A modal dialog on the native `<dialog>` element, opened with `showModal()`: it sits in the top
layer, makes the rest of the page inert, contains focus and closes on Escape.

`title` (required) is the visible heading and names the dialog; `description` is connected with
`aria-describedby`. `body` and `footer` receive `close(returnValue)`, which closes at once, and
`requestClose(returnValue)`, which `onrequestclose` can veto. Escape and, with `closeOnOutside`, a
backdrop click take the veto path too. Put `autofocus` on the control that should get focus on
open; otherwise the browser picks the first focusable one.

Bind `open` to control the dialog, or render the control that opens it from `trigger`: put
`{@attach attachment}` on a real button. The attachment sets `aria-haspopup`, `aria-expanded` and
`aria-controls`, toggles the dialog on click and, with `restoreFocus`, gets focus back on close.
With no trigger, focus returns to what had it before the dialog opened.

The consumer's `class` and every other attribute go to the `<dialog>` element. The component owns
no form state or action policy: the body may hold a `<form method="dialog">` whose submit
buttons close the dialog with their `value` as the `returnValue`.

Structural CSS only: the body scrolls inside the panel and each `size` has a width. A theme draws
the surface, the backdrop and the spacing from `[data-ui-dialog]`, its parts and `data-size`.

**Example**

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';

	let open = $state(false);
</script>

<Dialog bind:open>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Edit account</button>
	{/snippet}
	{#snippet title()}Edit account{/snippet}
	{#snippet description()}Changes apply to future statements.{/snippet}
	{#snippet body()}<input aria-label="Account name" autofocus />{/snippet}
	{#snippet footer({ close, requestClose })}
		<button type="button" onclick={() => requestClose()}>Cancel</button>
		<button type="button" onclick={() => close('saved')}>Save</button>
	{/snippet}
</Dialog>
```

**Props:** `DialogProps`

### DialogSize

Preset panel width, exposed as `data-size`.

```ts
type DialogSize = 'small' | 'medium' | 'large' | 'full';
```

### DialogProps

Props of `Dialog`.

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
| `title`           | `SnippetOrLabel`                           |            | Required visible heading, rendered in an `<h2>`; it names the dialog.                                                                                                                                                                                                                                                         |
| `description?`    | `SnippetOrLabel`                           |            | Supporting text in a `<p>`; it describes the dialog through `aria-describedby`.                                                                                                                                                                                                                                               |
| `body`            | `Snippet<[DialogContentProps]>`            |            | Main content, the scrolling region of the dialog.                                                                                                                                                                                                                                                                             |
| `footer?`         | `Snippet<[DialogContentProps]>`            |            | Actions, rendered after the body.                                                                                                                                                                                                                                                                                             |
| `size?`           | `DialogSize`                               | `'medium'` | Preset panel width, exposed as `data-size`.                                                                                                                                                                                                                                                                                   |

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

### With a trigger

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';

	let result = $state('none yet');
</script>

<Dialog onclose={({ returnValue }) => (result = returnValue || 'dismissed')}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Edit account</button>
	{/snippet}
	{#snippet title()}Edit account{/snippet}
	{#snippet description()}Changes apply to future statements.{/snippet}
	{#snippet body()}
		<!-- svelte-ignore a11y_autofocus -->
		<label>Account name <input value="Everyday account" autofocus /></label>
	{/snippet}
	{#snippet footer({ close })}
		<button type="button" onclick={() => close('cancelled')}>Cancel</button>
		<button type="button" onclick={() => close('saved')}>Save</button>
	{/snippet}
</Dialog>
<p>Closed with: {result}</p>
```

### Controlled with bind:open

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';

	let open = $state(false);
</script>

<button type="button" onclick={() => (open = true)}>Open from the page</button>
<p>open: {open}</p>
<Dialog bind:open closeOnOutside title="Session expired" body={sessionBody}>
	{#snippet footer({ close })}
		<button type="button" onclick={() => close()}>Dismiss</button>
	{/snippet}
</Dialog>

{#snippet sessionBody()}Sign in again to keep working. Clicking the backdrop dismisses this dialog.{/snippet}
```

### Sizes

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';

	const sizes: DialogSize[] = ['small', 'medium', 'large'];
</script>

{#each sizes as size (size)}
	<Dialog {size} title="{size} dialog" body={sizeBody}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>{size}</button>
		{/snippet}
	</Dialog>
{/each}

{#snippet sizeBody()}The width is a preset; the theme styles everything else.{/snippet}
```

### Vetoing a close request

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';

	let unsaved = $state(true);
</script>

<label><input type="checkbox" bind:checked={unsaved} /> Unsaved changes</label>
<Dialog onrequestclose={(event) => unsaved && event.preventDefault()}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Edit draft</button>
	{/snippet}
	{#snippet title()}Edit draft{/snippet}
	{#snippet description()}Escape and Cancel are refused while changes are unsaved.{/snippet}
	{#snippet body()}
		<!-- svelte-ignore a11y_autofocus -->
		<textarea aria-label="Draft" rows="3" autofocus></textarea>
	{/snippet}
	{#snippet footer({ close, requestClose })}
		<button type="button" onclick={() => requestClose('cancel')}>Cancel</button>
		<button type="button" onclick={() => close('saved')}>Save</button>
	{/snippet}
</Dialog>
```

### Native form

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';

	let result = $state('none yet');
</script>

<Dialog onclose={({ returnValue }) => (result = returnValue)}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Rename</button>
	{/snippet}
	{#snippet title()}Rename file{/snippet}
	{#snippet body()}
		<form id="rename" method="dialog">
			<!-- svelte-ignore a11y_autofocus -->
			<label>Name <input name="name" value="report.pdf" required autofocus /></label>
		</form>
	{/snippet}
	{#snippet footer({ close })}
		<button type="button" onclick={() => close('cancel')}>Cancel</button>
		<button form="rename" value="rename">Rename</button>
	{/snippet}
</Dialog>
<p>returnValue: {result}</p>
```
