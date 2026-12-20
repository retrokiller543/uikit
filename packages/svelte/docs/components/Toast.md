# Toast

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/dialog`, `@tosic/uikit-svelte/toast`, `@tosic/uikit-svelte`.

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

### Toaster

Shows the toasts of a store at an edge of the viewport. Mount it once, near the root of the app,
and open toasts from anywhere with `toast('Saved')`, `toast.success`, `.info`, `.warning`,
`.error`, `.loading`, `.custom` and `.promise`. For a second place on screen, make another store
with `createToaster()` and pass it as `toaster`.

A toast closes by itself after `duration`. Its timer pauses while a toast is hovered,
swiped or has focus and while the page is hidden. A loading toast, and one with an `action` and no `duration` of
its own, stays until it is dismissed. At most `limit` toasts show; older ones wait hidden with
their time left. `ondismiss` on the toast tells why it closed.

`layout="stack"` piles the toasts up with the newest in front, and spreads them out while one is
hovered, swiped or has focus. When the toast under the mouse closes, they stay spread if another one
takes its place there. `layout="list"` shows them one after another. A toast can be swiped
away toward the edges of its `position`: far or fast enough closes it, else it springs back.
Dragging with a mouse on text selects the text instead. Buttons, links, inputs, labels and focusable
elements in a toast keep working. Anything clickable in `item` or `content` must be one of those,
since a press elsewhere can start a swipe, which takes the click.

A new toast's title and description are announced once, politely or at once by its
`announcement`, also when it waits hidden; an update is announced when that text changes. Toasts
stay visible and usable above an open modal dialog. `hotkey` focuses the newest toast, Escape
closes the focused one, and focus then goes to the next toast, else back to where it was.

`item` renders every toast's content and `icon` its icon; a toast's own `content` or `icon` wins.
Every text comes from `labels`.

The consumer's `class` and every other attribute go to the root, `[data-ui-toaster]`, with
`data-position`, `data-layout` and, while a stack is spread out, `data-expanded`. Structural CSS
only: it places the toasts and lets clicks beside them through to the page. A theme pads
`[data-ui-toaster-viewport]` to keep toasts off the edge, sets `--ui-toaster-gap` between them and
`--ui-toaster-peek`, how far each piled toast shows behind the one before it, and styles
`[data-ui-toast]` and its parts by `data-variant`, `data-loading` and `data-state`. Both
variables are `0px` without a theme, and the content of a piled toast is transparent.

Toasts are placed with `translate`, so a theme can put a transition on it, except under
`[data-swiping]`, and has `transform`, `scale` and `opacity` to itself. Each toast has
`--ui-toast-index` (0 for the newest, which also has `data-front`), `--ui-toast-offset` (the height
of the toasts in front of it), `--ui-toast-front-size`, and `--ui-toast-swipe-x` and `-y`. A closing
toast has `data-state="closing"`, stays where it was and leaves when its own CSS animation or
transition ends; one that was swiped away also has `data-swipe-direction`.

**Example**

```svelte
<script lang="ts">
	import { Toaster, toast } from '@tosic/uikit-svelte/toast';
</script>

<Toaster position="bottom-end" />
<button onclick={() => toast.success('Saved', { action: { label: 'Undo', onclick: undo } })}>
	Save
</button>
```

**Props:** `ToasterProps`

### createToaster

Makes a store for a `Toaster`. On the server every call does nothing but return an id.

Every change gives a toast a new object, which restarts its timer. A call that opens or reuses a
toast shows it as not loading, unless its options say otherwise.

```ts
function createToaster(): ToasterStore;
```

### toast

The shared store. Make more with `createToaster()` for a second place on screen.

```ts
const toast: ToasterStore;
```

### ToasterStore

The store a `Toaster` shows. `toast` is one, and `createToaster()` makes more. Every call that opens a toast returns its id, except `promise`, which returns the promise.

| Member    | Type                                                                                                                     | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `success` | `(title: string, options?: ToastOptions) => string \| number`                                                            |         | Opens a toast with the variant `'success'`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `info`    | `(title: string, options?: ToastOptions) => string \| number`                                                            |         | Opens a toast with the variant `'info'`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `warning` | `(title: string, options?: ToastOptions) => string \| number`                                                            |         | Opens a toast with the variant `'warning'`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `error`   | `(title: string, options?: ToastOptions) => string \| number`                                                            |         | Opens a toast with the variant `'danger'`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `loading` | `(title: string, options?: ToastOptions) => string \| number`                                                            |         | Opens a loading toast, which stays until it is updated or dismissed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `custom`  | `(content: Snippet<[ToastItemState]>, options?: ToastOptions) => string \| number`                                       |         | Opens a toast whose content comes from `content`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `update`  | `(id: string \| number, options: ToastOptions) => void`                                                                  |         | Changes an open toast and restarts its timer. Does nothing for an unknown or closing id.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `dismiss` | `(id?: string \| number) => void`                                                                                        |         | Closes the toast with this id with the reason `'api'`, or every toast when left out.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `promise` | `<Result>(promise: Promise<Result> \| (() => Promise<Result>), options: ToastPromiseOptions<Result>) => Promise<Result>` |         | Follows a promise with one toast: loading, then success or error. Returns a promise that settles with the same result or the same reason. An outcome without text, or with an empty string, dismisses the toast; a text callback that throws does too, and the error goes to `reportError`. Pass `id` to know which toast it is. When several calls share an `id`, the latest one owns the toast and the older ones no longer change it. A call that reuses an open toast first drops what the earlier `promise` call set on it, except what was changed since. You may ignore the returned promise when the toast shows the failure. A failure it does not show reaches `unhandledrejection` unless you handle the returned promise: there is no `error` text, the toast was closed, the text callback threw, or a newer call owns the toast. On the server, where nothing is shown, a failure counts as handled when `error` was given. |
| `toasts`  | `readonly Toast[]`                                                                                                       |         | The open and closing toasts, oldest first. Reactive.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### ToastOptions

Options of a toast; every one is optional.

| Option          | Type                                 | Default     | Description                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id?`           | `string \| number`                   |             | Identity of the toast. Reusing the id of an open toast updates it and restarts its timer. The new options are merged over the open toast, so pass `undefined` for one it should lose, such as `action` or `content`. Generated when left out. |
| `title?`        | `string`                             |             | Short text announced and shown first.                                                                                                                                                                                                         |
| `description?`  | `string`                             |             | Longer text shown below the title.                                                                                                                                                                                                            |
| `variant?`      | `ToastVariant`                       | `'neutral'` | Visual treatment, exposed as `data-variant`.                                                                                                                                                                                                  |
| `loading?`      | `boolean`                            | `false`     | Shows the loading state. A loading toast never closes on its own.                                                                                                                                                                             |
| `icon?`         | `Snippet`                            |             | Leading icon. Kept decorative unless it adds information. Wins over the Toaster's `icon` snippet.                                                                                                                                             |
| `content?`      | `Snippet<[ToastItemState]>`          |             | Replaces the visible title and description; the icon and the buttons stay. Wins over the Toaster's `item` snippet. Give a `title` as well: it is what gets announced.                                                                         |
| `action?`       | `ToastButton`                        |             | Main button. A toast with an action stays open until dismissed, unless it has an explicit `duration`.                                                                                                                                         |
| `cancel?`       | `ToastButton`                        |             | Secondary button that dismisses the toast with the reason `'cancel'`.                                                                                                                                                                         |
| `duration?`     | `number`                             |             | Milliseconds before the toast closes; `Infinity` keeps it open. Defaults to the Toaster's `duration`.                                                                                                                                         |
| `dismissible?`  | `boolean`                            | `true`      | Turns the close button, swiping and Escape on or off.                                                                                                                                                                                         |
| `announcement?` | `ToastAnnouncement`                  | `'polite'`  | How the title and description are announced.                                                                                                                                                                                                  |
| `data?`         | `unknown`                            |             | Your own data, kept on the toast and passed to the snippets.                                                                                                                                                                                  |
| `ondismiss?`    | `(event: ToastDismissEvent) => void` |             | Runs once when the toast starts closing.                                                                                                                                                                                                      |

### ToastItemState

What a toast's `content` and the Toaster's `item` snippet receive.

| Member    | Type         | Default | Description                                 |
| --------- | ------------ | ------- | ------------------------------------------- |
| `toast`   | `Toast`      |         | The toast to render.                        |
| `dismiss` | `() => void` |         | Closes the toast with the reason `'close'`. |

### Toast

An open or closing toast as the store lists it.

| Member          | Type                                 | Default     | Description                                                                                                                                                           |
| --------------- | ------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cancel?`       | `ToastButton`                        |             | Secondary button that dismisses the toast with the reason `'cancel'`.                                                                                                 |
| `content?`      | `Snippet<[ToastItemState]>`          |             | Replaces the visible title and description; the icon and the buttons stay. Wins over the Toaster's `item` snippet. Give a `title` as well: it is what gets announced. |
| `title?`        | `string`                             |             | Short text announced and shown first.                                                                                                                                 |
| `loading?`      | `boolean`                            | `false`     | Shows the loading state. A loading toast never closes on its own.                                                                                                     |
| `description?`  | `string`                             |             | Longer text shown below the title.                                                                                                                                    |
| `variant?`      | `ToastVariant`                       | `'neutral'` | Visual treatment, exposed as `data-variant`.                                                                                                                          |
| `icon?`         | `Snippet`                            |             | Leading icon. Kept decorative unless it adds information. Wins over the Toaster's `icon` snippet.                                                                     |
| `action?`       | `ToastButton`                        |             | Main button. A toast with an action stays open until dismissed, unless it has an explicit `duration`.                                                                 |
| `duration?`     | `number`                             |             | Milliseconds before the toast closes; `Infinity` keeps it open. Defaults to the Toaster's `duration`.                                                                 |
| `dismissible?`  | `boolean`                            | `true`      | Turns the close button, swiping and Escape on or off.                                                                                                                 |
| `announcement?` | `ToastAnnouncement`                  | `'polite'`  | How the title and description are announced.                                                                                                                          |
| `data?`         | `unknown`                            |             | Your own data, kept on the toast and passed to the snippets.                                                                                                          |
| `ondismiss?`    | `(event: ToastDismissEvent) => void` |             | Runs once when the toast starts closing.                                                                                                                              |
| `id`            | `string \| number`                   |             | Identity of the toast, as given or generated.                                                                                                                         |
| `key`           | `number`                             |             | Unique to this appearance: a reused id gets a new key once the old toast has closed.                                                                                  |
| `state`         | `'open' \| 'closing'`                |             | `'open'` until it starts closing.                                                                                                                                     |

### ToastButton

A button of a toast. The toast closes after `onclick` unless it calls `preventDefault()`.

| Member     | Type                          | Default | Description                                                                                                                                                                                                                                               |
| ---------- | ----------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`    | `string`                      |         | Visible text and accessible name of the button.                                                                                                                                                                                                           |
| `onclick?` | `(event: MouseEvent) => void` |         | Runs on click. Call `event.preventDefault()` to keep the toast open. An action that restarts its own toast, such as a Retry that calls `promise()` with the same `id`, must do so: the click otherwise closes the toast and the new outcome is not shown. |

### ToastDismissEvent

What `ondismiss` receives.

| Member   | Type                 | Default | Description            |
| -------- | -------------------- | ------- | ---------------------- |
| `toast`  | `Toast`              |         | The toast that closed. |
| `reason` | `ToastDismissReason` |         | What closed it.        |

### ToastDismissReason

Why a toast closed.

```ts
type ToastDismissReason = 'timeout' | 'close' | 'action' | 'cancel' | 'swipe' | 'escape' | 'api';
```

### ToastVariant

Visual treatment of a toast, exposed as `data-variant`. It never decides announcement.

```ts
type ToastVariant = FeedbackVariant;
```

### FeedbackVariant

Visual treatment of a feedback message. It never decides how the message is announced.

```ts
type FeedbackVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
```

### ToastAnnouncement

How assistive technology announces a toast: politely or at once.

```ts
type ToastAnnouncement = Exclude<FeedbackAnnouncement, 'none'>;
```

### FeedbackAnnouncement

When assistive technology announces a feedback message: never, politely or at once.

```ts
type FeedbackAnnouncement = 'none' | 'polite' | 'assertive';
```

### ToastPromiseOptions<Result = unknown>

The texts of a promise toast. An outcome without text dismisses the toast; an empty string is no text.

| Option          | Type                                 | Default     | Description                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cancel?`       | `ToastButton`                        |             | Secondary button that dismisses the toast with the reason `'cancel'`.                                                                                                                                                                         |
| `content?`      | `Snippet<[ToastItemState]>`          |             | Replaces the visible title and description; the icon and the buttons stay. Wins over the Toaster's `item` snippet. Give a `title` as well: it is what gets announced.                                                                         |
| `id?`           | `string \| number`                   |             | Identity of the toast. Reusing the id of an open toast updates it and restarts its timer. The new options are merged over the open toast, so pass `undefined` for one it should lose, such as `action` or `content`. Generated when left out. |
| `description?`  | `string`                             |             | Longer text shown below the title.                                                                                                                                                                                                            |
| `variant?`      | `ToastVariant`                       | `'neutral'` | Visual treatment, exposed as `data-variant`.                                                                                                                                                                                                  |
| `icon?`         | `Snippet`                            |             | Leading icon. Kept decorative unless it adds information. Wins over the Toaster's `icon` snippet.                                                                                                                                             |
| `action?`       | `ToastButton`                        |             | Main button. A toast with an action stays open until dismissed, unless it has an explicit `duration`.                                                                                                                                         |
| `duration?`     | `number`                             |             | Milliseconds before the toast closes; `Infinity` keeps it open. Defaults to the Toaster's `duration`.                                                                                                                                         |
| `dismissible?`  | `boolean`                            | `true`      | Turns the close button, swiping and Escape on or off.                                                                                                                                                                                         |
| `announcement?` | `ToastAnnouncement`                  | `'polite'`  | How the title and description are announced.                                                                                                                                                                                                  |
| `data?`         | `unknown`                            |             | Your own data, kept on the toast and passed to the snippets.                                                                                                                                                                                  |
| `ondismiss?`    | `(event: ToastDismissEvent) => void` |             | Runs once when the toast starts closing.                                                                                                                                                                                                      |
| `loading?`      | `string \| ToastOptions`             |             | Shown while the promise is pending.                                                                                                                                                                                                           |
| `success?`      | `ToastPromiseMessage<Result>`        |             | Shown when the promise resolves.                                                                                                                                                                                                              |
| `error?`        | `ToastPromiseMessage<unknown>`       |             | Shown when the promise rejects.                                                                                                                                                                                                               |

### ToastPromiseMessage<Value>

What a toast of a settled `ToasterStore.promise` shows: text, or a function that makes the options from the result.

```ts
type ToastPromiseMessage<Value> =
	string | ToastOptions | ((value: Value) => string | ToastOptions | undefined) | undefined;
```

### ToastLayout

How a `Toaster` arranges its toasts: piled up, or one after another.

```ts
type ToastLayout = 'stack' | 'list';
```

### ToastPosition

Where a `Toaster` sits in the viewport. The sides are logical, so they follow right-to-left.

```ts
type ToastPosition =
	'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';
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

### DialogSize

Preset panel width, exposed as `data-size`.

```ts
type DialogSize = 'small' | 'medium' | 'large' | 'full';
```

### ToasterProps

Props of `Toaster`. Other attributes, `class` included, go to the root element. The root
moves into the topmost open modal dialog and back, so they apply there as well. `data-position` and
`data-layout` sit on the root.

| Member         | Type                        | Default        | Description                                                                                                                                                                           |
| -------------- | --------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toaster?`     | `ToasterStore`              | `toast`        | The store to show. Make more with `createToaster()` for a second place on screen.                                                                                                     |
| `position?`    | `ToastPosition`             | `'bottom-end'` | Where the toasts sit.                                                                                                                                                                 |
| `layout?`      | `ToastLayout`               | `'stack'`      | `'stack'` piles them up with the newest in front, and spreads them out while one is hovered, swiped or has focus. `'list'` shows them one after another, the newest nearest the edge. |
| `limit?`       | `number`                    | `3`            | How many toasts show; older ones wait hidden with their timers paused. At least 1.                                                                                                    |
| `duration?`    | `number`                    | `4000`         | Milliseconds before a toast closes; `Infinity` keeps it open.                                                                                                                         |
| `hotkey?`      | `string \| null`            | `'F8'`         | Key that focuses the newest toast, also from inputs. `null` turns it off.                                                                                                             |
| `closeButton?` | `boolean`                   | `true`         | Shows a close button in each dismissible toast.                                                                                                                                       |
| `labels?`      | `Partial<ToastLabels>`      |                | Texts to use in place of the English defaults; leave out the ones to keep.                                                                                                            |
| `item?`        | `Snippet<[ToastItemState]>` |                | Renders in place of a toast's title and description; the icon and the buttons stay. A toast's own `content` wins.                                                                     |
| `icon?`        | `Snippet<[Toast]>`          |                | Renders the leading icon of toasts that have none of their own. Gets the toast.                                                                                                       |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### ToastLabels

Every text a `Toaster` shows or announces.

| Member     | Type     | Default           | Description                                              |
| ---------- | -------- | ----------------- | -------------------------------------------------------- |
| `viewport` | `string` | `'Notifications'` | Name of the viewport region.                             |
| `close`    | `string` | `'Close'`         | Accessible name of the close button.                     |
| `loading`  | `string` | `'Loading'`       | Announced and shown for a loading toast without a title. |

## Examples

### Basic and the shared toast

```svelte
<script>
	import { Toaster, toast } from '@tosic/uikit-svelte/toast';
</script>

<div class="frame">
	<p>These use the shared <code>toast</code>. Press <kbd>F8</kbd> to focus the newest toast.</p>
	<div class="row">
		<button type="button" onclick={() => toast('Settings saved')}>Plain</button>
		<button
			type="button"
			onclick={() =>
				toast('Settings saved', { description: 'Your changes apply to every device.' })}
		>
			With a description
		</button>
		<button type="button" onclick={() => toast.dismiss()}>Dismiss all</button>
	</div>
	<Toaster />
</div>
```

### Variants

```svelte
<script lang="ts">
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	const variantsStore = createToaster();
</script>

<div class="frame">
	<div class="row">
		<button type="button" onclick={() => variantsStore('Neutral')}>Neutral</button>
		<button type="button" onclick={() => variantsStore.info('Info', { description: 'FYI.' })}>
			Info
		</button>
		<button type="button" onclick={() => variantsStore.success('Success')}>Success</button>
		<button type="button" onclick={() => variantsStore.warning('Warning')}>Warning</button>
		<button
			type="button"
			onclick={() => variantsStore.error('Error', { announcement: 'assertive' })}
		>
			Error (assertive)
		</button>
		<button type="button" onclick={() => variantsStore.loading('Working…')}>Loading</button>
		<button
			type="button"
			onclick={() =>
				variantsStore.warning('A title that is long enough to wrap onto several lines', {
					description: 'https://example.com/an/unbroken/path/that/never/breaks/for/anyone/ever',
					action: { label: 'Review' },
					cancel: { label: 'Later' }
				})}
		>
			Long text
		</button>
		<button type="button" onclick={() => variantsStore.dismiss()}>Dismiss all</button>
	</div>
	<Toaster toaster={variantsStore} layout="list" duration={Infinity} limit={10} hotkey={null} />
</div>
```

### Action with Undo

```svelte
<script lang="ts">
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	const undoStore = createToaster();
	let saved = $state(true);
	function undo(): void {
		saved = true;
		undoStore('Change undone', { variant: 'info' });
	}
	function deleteItem(): void {
		saved = false;
		undoStore.success('Item deleted', {
			description: 'It is gone from your list.',
			action: { label: 'Undo', onclick: undo }
		});
	}
</script>

<div class="frame">
	<p>A toast with an action stays until it is dismissed. Status: {saved ? 'kept' : 'deleted'}.</p>
	<button type="button" onclick={deleteItem}>Delete item</button>
	<Toaster toaster={undoStore} hotkey={null} />
</div>
```

### Promise

```svelte
<script module lang="ts">
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	function later<Value>(ms: number, run: () => Value): Promise<Value> {
		return new Promise((resolve, reject) =>
			setTimeout(() => {
				try {
					resolve(run());
				} catch (error) {
					reject(error);
				}
			}, ms)
		);
	}
</script>

<script lang="ts">
	const promiseStore = createToaster();
	function save(shouldFail: boolean): void {
		promiseStore
			.promise(
				later(1500, () => {
					if (shouldFail) throw new Error('Disk full');

					return 'report.pdf';
				}),
				{
					loading: 'Saving report…',
					success: (name) => ({ title: `Saved ${name}`, description: 'Stored in Documents.' }),
					error: (error) => ({
						title: 'Could not save',
						description: error instanceof Error ? error.message : 'Unknown error'
					})
				}
			)
			.catch(() => {});
	}
</script>

<div class="frame">
	<p>One toast goes from loading to success or error.</p>
	<div class="row">
		<button type="button" onclick={() => save(false)}>Save and succeed</button>
		<button type="button" onclick={() => save(true)}>Save and fail</button>
	</div>
	<Toaster toaster={promiseStore} hotkey={null} />
</div>
```

### Positions

```svelte
<script module lang="ts">
	import { Toaster, createToaster, type ToastPosition } from '@tosic/uikit-svelte/toast';

	const positions = [
		'top-start',
		'top-center',
		'top-end',
		'bottom-start',
		'bottom-center',
		'bottom-end'
	] as const satisfies readonly ToastPosition[];
</script>

<script lang="ts">
	const positionsStore = createToaster();
	let position = $state<ToastPosition>('bottom-end');
</script>

<div class="frame">
	<p>Six places, logical, so they follow right-to-left.</p>
	<label>
		Position
		<select bind:value={position}>
			{#each positions as value (value)}<option {value}>{value}</option>{/each}
		</select>
	</label>
	<div class="row">
		<button type="button" onclick={() => positionsStore.info(`Toast at ${position}`)}>
			Show toast
		</button>
		<button
			type="button"
			onclick={() => positionsStore.success('Fresh toast', { description: position })}
		>
			Show another
		</button>
	</div>
	<Toaster toaster={positionsStore} {position} hotkey={null} />
</div>
```

### Stack and list

```svelte
<script lang="ts">
	import { Toaster, createToaster, type ToastLayout } from '@tosic/uikit-svelte/toast';

	const layoutStore = createToaster();
	let layout = $state<ToastLayout>('stack');
	function addThree(): void {
		layoutStore('Backup finished', {
			description: 'All 240 files are safe, and 12 of them are new.'
		});
		layoutStore.info('Update ready');
		layoutStore.success('Profile saved', { action: { label: 'View' } });
	}
</script>

<div class="frame">
	<p>A stack piles the toasts up and spreads them out on hover and focus.</p>
	<label>
		Layout
		<select bind:value={layout}>
			<option value="stack">stack</option>
			<option value="list">list</option>
		</select>
	</label>
	<button type="button" onclick={addThree}>Add three toasts</button>
	<Toaster toaster={layoutStore} {layout} duration={Infinity} hotkey={null} />
</div>
```

### Swipe

```svelte
<script lang="ts">
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	const swipeStore = createToaster();
</script>

<div class="frame">
	<p>Drag a toast toward the edges it sits at. <code>dismissible: false</code> holds it.</p>
	<div class="row">
		<button type="button" onclick={() => swipeStore('Not me', { dismissible: false })}>
			Fixed toast
		</button>
		<button type="button" onclick={() => swipeStore.info('Swipe me right or down')}>
			Swipeable toast
		</button>
	</div>
	<Toaster toaster={swipeStore} duration={Infinity} hotkey={null} />
</div>
```

### Limit

```svelte
<script lang="ts">
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	const limitStore = createToaster();
	let counter = 0;
	function addMany(): void {
		for (let index = 0; index < 4; index += 1) {
			counter += 1;
			limitStore.info(`Message ${counter}`, { duration: Infinity });
		}
	}
</script>

<div class="frame">
	<p>At most two toasts show. Older ones wait hidden with their timers paused.</p>
	<div class="row">
		<button type="button" onclick={addMany}>Add four toasts</button>
		<button type="button" onclick={() => limitStore.dismiss()}>Dismiss all</button>
	</div>
	<output>{limitStore.toasts.length} open</output>
	<Toaster toaster={limitStore} duration={Infinity} limit={2} hotkey={null} />
</div>
```

### Content, item and icon snippets

```svelte
<script module lang="ts">
	import {
		Toaster,
		createToaster,
		type ToastItemState,
		type ToastVariant
	} from '@tosic/uikit-svelte/toast';

	const glyphs: Record<ToastVariant, string> = {
		neutral: 'i',
		info: 'i',
		success: '✓',
		warning: '!',
		danger: '×'
	};
</script>

<script lang="ts">
	const snippetsStore = createToaster();
</script>

<div class="frame">
	<p>The Toaster's <code>item</code> and <code>icon</code> snippets apply to every toast.</p>
	<div class="row">
		<button type="button" onclick={() => snippetsStore.success('Synced')}>Item and icon</button>
		<button
			type="button"
			onclick={() => snippetsStore.warning('Starred', { icon: badge, description: 'Own icon.' })}
		>
			Own icon
		</button>
		<button
			type="button"
			onclick={() =>
				snippetsStore.custom(banner, {
					title: 'Custom content',
					data: 'Comes from toast.custom.'
				})}
		>
			Custom content
		</button>
	</div>
	<Toaster toaster={snippetsStore} layout="list" duration={Infinity} hotkey={null}>
		{#snippet icon(entry)}<span aria-hidden="true">
				{glyphs[entry.variant ?? 'neutral']}
			</span>{/snippet}
		{#snippet item({ toast: entry })}
			<div data-ui-toast-title>{entry.title}!</div>
			{#if entry.description}<div data-ui-toast-description>{entry.description}</div>{/if}
		{/snippet}
	</Toaster>
</div>

{#snippet badge()}<span aria-hidden="true">★</span>{/snippet}

{#snippet banner({ toast: entry, dismiss }: ToastItemState)}<div data-ui-toast-title>
		{entry.title}
	</div>
	<div data-ui-toast-description>{entry.data}</div>
	<button type="button" onclick={dismiss}>Got it</button>{/snippet}
```

### Over a modal dialog

```svelte
<script lang="ts">
	import { Dialog } from '@tosic/uikit-svelte/dialog';
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	const dialogStore = createToaster();
	let dialogOpen = $state(false);
</script>

<div class="frame">
	<p>Toasts stay visible and clickable above an open modal dialog.</p>
	<button type="button" onclick={() => (dialogOpen = true)}>Open dialog</button>
	<Dialog
		bind:open={dialogOpen}
		title="Review changes"
		description="Toasts appear above this dialog."
	>
		{#snippet body()}
			<button
				type="button"
				onclick={() => dialogStore.info('Draft saved', { description: 'From inside the dialog.' })}
			>
				Show a toast
			</button>
		{/snippet}
		{#snippet footer({ close })}
			<button type="button" onclick={() => close()}>Close</button>
		{/snippet}
	</Dialog>
	<Toaster toaster={dialogStore} duration={Infinity} hotkey={null} />
</div>
```

### Action that keeps its toast open

```svelte
<script lang="ts">
	import { Toaster, createToaster } from '@tosic/uikit-svelte/toast';

	const keepStore = createToaster();
	let attempts = $state(0);
	function retry(): void {
		const id = keepStore.error('Upload failed', {
			description: 'The connection dropped.',
			action: {
				label: 'Retry',
				onclick: (event) => {
					event.preventDefault();
					attempts += 1;
					keepStore.update(id, {
						description: `Retried ${attempts} time${attempts === 1 ? '' : 's'}.`
					});
				}
			}
		});
	}
</script>

<div class="frame">
	<p>Retry calls <code>preventDefault()</code> and updates the toast instead of closing it.</p>
	<button type="button" onclick={retry}>Start upload</button>
	<Toaster toaster={keepStore} hotkey={null} />
</div>
```
