# ConfirmDialog

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/confirm-dialog`, `@tosic/uikit-svelte/dialog`, `@tosic/uikit-svelte`.

## API

### ConfirmDialog

A modal that asks for a decision with consequences, on Dialog's native modal and with
`role="alertdialog"`. `title` and `description` are required, so the dialog always names the
decision and says what follows from it. `confirmLabel` and `cancelLabel` are the two buttons'
text; `children` holds optional detail between the description and the actions.

Focus starts on cancel, the safe choice, or on confirm with `initialFocus="confirm"`. Escape
cancels, with the return value `cancel` like the Cancel button; a backdrop click does not. The
buttons are `type="button"`, so a ConfirmDialog inside a `<form>` never submits it, except that
confirm submits in form mode (see `form`). Form mode can't be used when the ConfirmDialog sits
inside another `<form>`: its buttons would be nested in it.

`onconfirm` may return a promise. Until it settles the dialog stays open with `data-busy`, both
buttons are `aria-disabled`, and Escape is ignored. When it resolves the dialog closes with the
return value `confirm`; when it rejects the dialog stays open, shows `data-failed` and calls
`onerror`. Cancel closes with the return value `cancel`. To use a native form instead, put a
`<form method="dialog">` in `children` and give its id as `form`: the confirm button then submits
it and the dialog closes with the return value `confirm`.

The consumer's `class` and every other attribute go to the `<dialog>` element. The open state,
`trigger` and the `onopenchange`, `onrequestclose` and `onclose` events work as in Dialog.

**Example**

```svelte
<ConfirmDialog
	confirmLabel="Delete"
	cancelLabel="Keep"
	onconfirm={() => deleteAccount()}
	onerror={(error) => report(error)}
>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Delete account</button>
	{/snippet}
	{#snippet title()}Delete account?{/snippet}
	{#snippet description()}This permanently removes access to the account.{/snippet}
</ConfirmDialog>
```

**Props:** `ConfirmDialogProps`

### ConfirmDialogProps

Props of `ConfirmDialog`.

| Member            | Type                        | Default    | Description                                                                                                                                                                                                                                                  |
| ----------------- | --------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `closeOnOutside?` | `never`                     |            | Not available: a confirmation is never dismissed by a backdrop click.                                                                                                                                                                                        |
| `title`           | `SnippetOrLabel`            |            | Required visible heading; it names the dialog.                                                                                                                                                                                                               |
| `description`     | `SnippetOrLabel`            |            | Required consequence of the decision; it describes the dialog through `aria-describedby`.                                                                                                                                                                    |
| `children?`       | `Snippet`                   |            | Optional detail between the description and the actions.                                                                                                                                                                                                     |
| `confirmLabel`    | `SnippetOrLabel`            |            | Text of the confirm button.                                                                                                                                                                                                                                  |
| `cancelLabel`     | `SnippetOrLabel`            |            | Text of the cancel button.                                                                                                                                                                                                                                   |
| `initialFocus?`   | `ConfirmDialogInitialFocus` | `'cancel'` | Which button gets focus on open; changing it takes effect the next time the dialog opens. An element with `autofocus` inside `children` comes first in tree order and wins.                                                                                  |
| `onerror?`        | `(error: unknown) => void`  |            | Called when `onconfirm` throws or rejects. Without it the error is rethrown from the click handler, which makes it an unhandled promise rejection. Render the message in `children` as a live region (`role="alert"`) from here so the failure is announced. |
| `size?`           | `DialogSize`                | `'small'`  | Preset panel width, exposed as `data-size`.                                                                                                                                                                                                                  |

Also takes every member of `DialogNativeProps` and every `DialogBehaviorProps` member except `closeOnOutside`.

Takes exactly one of `ConfirmDialogFormProps` or `ConfirmDialogHandlerProps`.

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

### ConfirmDialogInitialFocus

The control that gets focus when a ConfirmDialog opens.

```ts
type ConfirmDialogInitialFocus = 'cancel' | 'confirm';
```

### DialogSize

Preset panel width, exposed as `data-size`.

```ts
type DialogSize = 'small' | 'medium' | 'large' | 'full';
```

### ConfirmDialogFormProps

Form mode: the confirm button submits a `<form method="dialog">`.

| Member       | Type     | Default | Description                                                                                                                                                                                                                                           |
| ------------ | -------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onconfirm?` | `never`  |         | Not available together with `form`: the form's own submit closes the dialog.                                                                                                                                                                          |
| `form`       | `string` |         | The id of a `<form method="dialog">` in `children`. The confirm button then submits that form: the browser validates it and closes the dialog with the return value `confirm`. Not usable when the ConfirmDialog is rendered inside another `<form>`. |

### ConfirmDialogHandlerProps

Handler mode: `onconfirm` decides when the dialog closes.

| Member       | Type                          | Default | Description                                                                                                                                                                                                                                                                     |
| ------------ | ----------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onconfirm?` | `() => void \| Promise<void>` |         | Called when the confirm button is clicked. The dialog closes with the return value `confirm` when it returns, or when the promise it returns resolves. While a promise is pending the dialog stays open and busy; if it rejects, the dialog stays open and `onerror` is called. |
| `form?`      | `undefined`                   |         | Not available together with `onconfirm`: use `form` or `onconfirm`, not both.                                                                                                                                                                                                   |

## Examples

### Cancel has focus

```svelte
<script lang="ts">
	import { ConfirmDialog } from '@tosic/uikit-svelte/confirm-dialog';

	let decision = $state('none yet');
</script>

<ConfirmDialog
	confirmLabel="Delete permanently"
	cancelLabel="Keep account"
	onconfirm={() => {
		decision = 'deleted';
	}}
	onclose={({ returnValue }) => returnValue === 'cancel' && (decision = 'kept')}
>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Delete account</button>
	{/snippet}
	{#snippet title()}Delete Everyday account?{/snippet}
	{#snippet description()}This permanently removes access to the account.{/snippet}
	<p>Transactions stay in the audit log.</p>
</ConfirmDialog>
<p>Decision: {decision}</p>
```

### Confirm has focus

```svelte
<script>
	import { ConfirmDialog } from '@tosic/uikit-svelte/confirm-dialog';
</script>

<ConfirmDialog confirmLabel="Discard draft" cancelLabel="Keep editing" initialFocus="confirm">
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Close editor</button>
	{/snippet}
	{#snippet title()}Discard draft?{/snippet}
	{#snippet description()}Unsaved changes are lost.{/snippet}
</ConfirmDialog>
```

### Async confirm that fails once

```svelte
<script module lang="ts">
	import { ConfirmDialog } from '@tosic/uikit-svelte/confirm-dialog';

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
</script>

<script lang="ts">
	let attempts = $state(0);
	let failure = $state('');
</script>

<ConfirmDialog
	confirmLabel="Send"
	cancelLabel="Cancel"
	onconfirm={async () => {
		attempts += 1;
		failure = '';
		await wait(1200);
		if (attempts === 1) throw new Error('Network down');
	}}
	onerror={(error) => (failure = error instanceof Error ? error.message : 'Unknown error')}
	onclose={() => (failure = '')}
>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Send payment</button>
	{/snippet}
	{#snippet title()}Send 250 SEK?{/snippet}
	{#snippet description()}The first attempt fails after a second; the dialog stays open and confirm
		can be retried.{/snippet}
	<!-- Mounted while empty, so assistive technology announces the text when it appears. -->
	<p role="alert">{failure}</p>
</ConfirmDialog>
<p>Attempts: {attempts}</p>
```

### Native form

```svelte
<script lang="ts">
	import { ConfirmDialog } from '@tosic/uikit-svelte/confirm-dialog';

	let decision = $state('none yet');
</script>

<ConfirmDialog
	form="reason"
	confirmLabel="Remove"
	cancelLabel="Keep"
	onclose={({ returnValue }) => (decision = returnValue)}
>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Remove payment</button>
	{/snippet}
	{#snippet title()}Remove scheduled payment?{/snippet}
	{#snippet description()}The next transfer will not be sent.{/snippet}
	<form id="reason" method="dialog">
		<label>Reason <input name="reason" required /></label>
	</form>
</ConfirmDialog>
<p>returnValue: {decision}</p>
```
