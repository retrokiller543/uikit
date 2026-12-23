# FileUploader

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/field`, `@tosic/uikit-svelte/file-uploader`, `@tosic/uikit-svelte/progress-bar`, `@tosic/uikit-svelte`.

## API

### Field

A labelled form control with optional description and validation feedback. It generates the
control's `id` and the ARIA relationships between control, description and errors, and hands
them to the `control` snippet; spread them onto the control last so Field owns the final values.

Validation comes from `field` (a SvelteKit remote form field, or anything with an `issues()`
reader) or from `issues` (manually managed form data). The two are mutually exclusive and both
need an `errors` snippet. Its container is always rendered as a polite live region so screen
readers announce issues that appear after mount; the snippet's content, and the control's
`aria-errormessage` and `aria-describedby` reference to it, exist only while there are issues.

The component ships no CSS. A theme styles `[data-ui-field]` and its parts, and the state
attributes `data-invalid`, `data-required` and `data-disabled`.

**Example**

```svelte
<Field issues={form?.issues}>
	{#snippet label()}Account name{/snippet}
	{#snippet control(props)}
		<Input name="name" {...props} />
	{/snippet}
	{#snippet errors(issues)}
		{#each issues as issue}<p>{issue.message}</p>{/each}
	{/snippet}
</Field>
```

**Props:** `FieldProps`

### FileUploader

Picks files from a chooser or a drop and lists them, with one hidden native `<input type="file">`
as the form's truth. Picked and dropped files take the same path: they are checked against the
policy (`fileTypes` or `accept`, `maxFileSize`, `multiple` and `maxFiles`, then `validateFile`),
the accepted ones replace the selection and are written back to the input, so a form submits only
those, and the rejected ones are listed with their reasons. Where the browser cannot rewrite the
input's files, the input is cleared instead.

The trigger is the one focusable control; the `id` and `aria-*` of a Field reach it, so a Field
label opens the chooser. `required` goes to the hidden input, which the form validates. `drop` makes the whole root a drop target and sets
`data-dragging` while files are over it. The list names each file, shows its size and a remove
button, and a summary gives the count and total size. After a remove, focus moves to the remove
button now at that index, then the last one, then the list. While the list overflows it becomes a
focusable labelled region, so it can be scrolled by keyboard. A polite status says how many files
were accepted and rejected.

`bind:files` follows the selection; changing it from outside updates the input and is not
revalidated. `onfileschange` reports changes the user makes, with a `source` of `pick`, `drop`,
`remove`, `clear` or `reset`. A form reset restores the files the input holds, so a prevented reset
keeps them. Call `clear()` on the component to empty it, with focus on the trigger unless
`focus: false`. Policy errors (a malformed MIME pattern, an async `validateFile`) throw.

Every string comes from `labels`. The component ships only structural CSS; a theme styles
`[data-ui-file-uploader]` with `data-dragging`, `data-disabled` and `data-empty`, and its parts.

**Example**

```svelte
<script lang="ts">
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';

	let files = $state<readonly File[]>([]);
</script>

<FileUploader
	name="statements"
	multiple
	maxFiles={5}
	maxFileSize={2_000_000}
	fileTypes={{ allow: ['.csv', 'application/pdf'] }}
	bind:files
/>
```

**Props:** `FileUploaderProps`

### ProgressBar

Task completion as a native `<progress>`, so assistive technology announces a progressbar with
its value and maximum. Omit `value` while the amount done is unknown: the bar is then
indeterminate and exposes no current value. `max` defaults to 1, as natively.

Give it exactly one accessible name, with `aria-label` or `aria-labelledby`. Role and ARIA value
attributes are native and cannot be set. `data-state` is `determinate` or `indeterminate`; the
theme draws the bar and the indeterminate motion, including its reduced-motion fallback. Other
attributes, events, attachments and `class` go to the element.

**Example**

```svelte
<ProgressBar aria-label="Uploading statements" value={6} max={10} />
<ProgressBar aria-labelledby="sync-label" />
```

**Props:** `ProgressBarProps`

### FieldProps<Issue = FieldIssue>

Props of `Field`. `field` and `issues` are mutually exclusive sources of validation.

Also takes every member of `FieldBaseProps`.

Takes exactly one of `FieldWithoutValidation` or `FieldWithSource<Issue>` or `FieldWithIssues<Issue>`.

### FieldIssue

One validation problem shown by a `Field`.

| Member    | Type                            | Default | Description                            |
| --------- | ------------------------------- | ------- | -------------------------------------- |
| `message` | `string`                        |         | Text for the user.                     |
| `path?`   | `readonly (string \| number)[]` |         | Where in the form data the problem is. |

### FieldBaseProps

Props every Field takes, whatever its validation source.

| Member         | Type                           | Default | Description                                                       |
| -------------- | ------------------------------ | ------- | ----------------------------------------------------------------- |
| `label`        | `Snippet`                      |         | Visible label of the control.                                     |
| `control`      | `Snippet<[FieldControlProps]>` |         | Renders the control with the wiring attributes. Spread them last. |
| `description?` | `Snippet`                      |         | Optional supporting text announced with the control.              |
| `controlId?`   | `string`                       |         | Overrides the generated control id.                               |
| `required?`    | `boolean`                      | `false` | Marks the field and its control as required.                      |
| `disabled?`    | `boolean`                      | `false` | Marks the field and its control as disabled.                      |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### FieldControlProps

The wiring a `Field` hands its control: the argument of the `control` snippet in Svelte and
of the function child in Astro. Spread it onto the control last.

| Member               | Type     | Default | Description                                            |
| -------------------- | -------- | ------- | ------------------------------------------------------ |
| `id`                 | `string` |         | Id the label points at.                                |
| `aria-describedby?`  | `string` |         | Ids of the description and, while invalid, the errors. |
| `aria-errormessage?` | `string` |         | Id of the errors, set only while invalid.              |
| `aria-invalid?`      | `true`   |         | `true` while there are issues.                         |
| `required?`          | `true`   |         | `true` when the field is required.                     |
| `disabled?`          | `true`   |         | `true` when the field is disabled.                     |

### FieldWithoutValidation

A Field that shows no validation feedback.

| Member    | Type    | Default | Description                       |
| --------- | ------- | ------- | --------------------------------- |
| `field?`  | `never` |         | Not available without validation. |
| `issues?` | `never` |         | Not available without validation. |
| `errors?` | `never` |         | Not available without validation. |

### FieldWithSource<Issue>

A Field that reads issues from a reactive source.

| Member    | Type                          | Default | Description                                                   |
| --------- | ----------------------------- | ------- | ------------------------------------------------------------- |
| `field`   | `FieldIssueSource<Issue>`     |         | SvelteKit remote form field or another reactive issue source. |
| `issues?` | `never`                       |         | Not available with `field`; use one or the other.             |
| `errors`  | `Snippet<[readonly Issue[]]>` |         | Rendered only while the field has issues.                     |

### FieldIssueSource<Issue = FieldIssue>

Structural subset implemented by SvelteKit remote form fields: anything with an `issues()` reader.

| Member   | Type                                  | Default | Description                                                                        |
| -------- | ------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `issues` | `() => readonly Issue[] \| undefined` |         | The current issues, read reactively; empty or `undefined` when the field is valid. |

### FieldWithIssues<Issue>

A Field that shows issues passed in as data.

| Member   | Type                            | Default | Description                                                            |
| -------- | ------------------------------- | ------- | ---------------------------------------------------------------------- |
| `field?` | `never`                         |         | Not available with `issues`; use one or the other.                     |
| `issues` | `readonly Issue[] \| undefined` |         | Validation issues from a form action or another manually managed form. |
| `errors` | `Snippet<[readonly Issue[]]>`   |         | Rendered only while `issues` has entries.                              |

### FileUploaderProps

Props of `FileUploader`. Other attributes, `class` included, go to the root.

| Member               | Type                                                | Default | Description                                                                                                            |
| -------------------- | --------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `id?`                | `string`                                            |         | Id of the trigger button, so a Field label points at it.                                                               |
| `aria-describedby?`  | `string`                                            |         | Ids of the Field's description and errors, on the trigger.                                                             |
| `aria-errormessage?` | `string`                                            |         | Id of the Field's errors, on the trigger.                                                                              |
| `aria-invalid?`      | `boolean \| 'true' \| 'false'`                      |         | Marks the trigger invalid.                                                                                             |
| `files?`             | `readonly File[]`                                   | `[]`    | Bindable selection. Changing it from outside updates the native input and is not revalidated.                          |
| `accept?`            | `string`                                            |         | A native `accept` hint for the chooser, also the type policy when `fileTypes` is absent.                               |
| `multiple?`          | `boolean`                                           | `false` | Allows more than one file.                                                                                             |
| `maxFiles?`          | `number`                                            |         | The most files to accept in one pick or drop.                                                                          |
| `maxFileSize?`       | `number`                                            |         | The largest accepted file, in bytes.                                                                                   |
| `fileTypes?`         | `FileTypeRule`                                      |         | The authoritative allow and deny patterns; `*` globs on MIME types, `.suffix` or names. Malformed MIME patterns throw. |
| `validateFile?`      | `(file: File) => FileValidationResult \| undefined` |         | The final synchronous check, after the type, size and count checks.                                                    |
| `capture?`           | `boolean \| 'user' \| 'environment'`                |         | Browser capture preference for compatible devices.                                                                     |
| `disabled?`          | `boolean`                                           | `false` | Disables the trigger, the drop target and the input.                                                                   |
| `name?`              | `string`                                            |         | Name of the file input in a form.                                                                                      |
| `form?`              | `string`                                            |         | Id of the form the input belongs to.                                                                                   |
| `required?`          | `boolean`                                           | `false` | Makes the input required.                                                                                              |
| `drop?`              | `boolean`                                           | `true`  | Makes the root a drop target, with `data-dragging` while files are over it.                                            |
| `labels?`            | `Partial<FileUploaderLabels>`                       |         | Replaces the English strings. Missing entries keep their defaults.                                                     |
| `hint?`              | `SnippetOrLabel`                                    |         | The drop instructions: a string or a snippet. Defaults to `labels.hint`.                                               |
| `trigger?`           | `Snippet<[FileUploaderTriggerState]>`               |         | Renders your own trigger button. Spread `state.props` on it.                                                           |
| `onfileschange?`     | `(change: FileUploaderChange) => void`              |         | Called after the user changes the selection, and after a form reset changes it; not when the parent sets `files`.      |
| `item?`              | `Snippet<[File, FileUploaderItemState]>`            |         | Customizes one row of the list. The uploader still owns the list, keys and focus.                                      |
| `children?`          | `never`                                             |         | Not available: the data source owns the structure.                                                                     |

Also takes every member of `NativeRootProps`.

### NativeRootProps

Native `<div>` attributes, minus those the uploader owns. They go to the root.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `id`, `aria-describedby`, `aria-errormessage`, `aria-invalid`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### FileUploaderOptions

The behaviour props of `FileUploader`: the selection, its policy, the form wiring and the callbacks.

| Option               | Type                                                | Default | Description                                                                                                            |
| -------------------- | --------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `id?`                | `string`                                            |         | Id of the trigger button, so a Field label points at it.                                                               |
| `aria-describedby?`  | `string`                                            |         | Ids of the Field's description and errors, on the trigger.                                                             |
| `aria-errormessage?` | `string`                                            |         | Id of the Field's errors, on the trigger.                                                                              |
| `aria-invalid?`      | `boolean \| 'true' \| 'false'`                      |         | Marks the trigger invalid.                                                                                             |
| `files?`             | `readonly File[]`                                   | `[]`    | Bindable selection. Changing it from outside updates the native input and is not revalidated.                          |
| `accept?`            | `string`                                            |         | A native `accept` hint for the chooser, also the type policy when `fileTypes` is absent.                               |
| `multiple?`          | `boolean`                                           | `false` | Allows more than one file.                                                                                             |
| `maxFiles?`          | `number`                                            |         | The most files to accept in one pick or drop.                                                                          |
| `maxFileSize?`       | `number`                                            |         | The largest accepted file, in bytes.                                                                                   |
| `fileTypes?`         | `FileTypeRule`                                      |         | The authoritative allow and deny patterns; `*` globs on MIME types, `.suffix` or names. Malformed MIME patterns throw. |
| `validateFile?`      | `(file: File) => FileValidationResult \| undefined` |         | The final synchronous check, after the type, size and count checks.                                                    |
| `capture?`           | `boolean \| 'user' \| 'environment'`                |         | Browser capture preference for compatible devices.                                                                     |
| `disabled?`          | `boolean`                                           | `false` | Disables the trigger, the drop target and the input.                                                                   |
| `name?`              | `string`                                            |         | Name of the file input in a form.                                                                                      |
| `form?`              | `string`                                            |         | Id of the form the input belongs to.                                                                                   |
| `required?`          | `boolean`                                           | `false` | Makes the input required.                                                                                              |
| `drop?`              | `boolean`                                           | `true`  | Makes the root a drop target, with `data-dragging` while files are over it.                                            |
| `labels?`            | `Partial<FileUploaderLabels>`                       |         | Replaces the English strings. Missing entries keep their defaults.                                                     |
| `hint?`              | `SnippetOrLabel`                                    |         | The drop instructions: a string or a snippet. Defaults to `labels.hint`.                                               |
| `trigger?`           | `Snippet<[FileUploaderTriggerState]>`               |         | Renders your own trigger button. Spread `state.props` on it.                                                           |
| `onfileschange?`     | `(change: FileUploaderChange) => void`              |         | Called after the user changes the selection, and after a form reset changes it; not when the parent sets `files`.      |

### FieldWiringProps

The Field control wiring, which goes onto the trigger button.

| Member               | Type                           | Default | Description                                                |
| -------------------- | ------------------------------ | ------- | ---------------------------------------------------------- |
| `id?`                | `string`                       |         | Id of the trigger button, so a Field label points at it.   |
| `aria-describedby?`  | `string`                       |         | Ids of the Field's description and errors, on the trigger. |
| `aria-errormessage?` | `string`                       |         | Id of the Field's errors, on the trigger.                  |
| `aria-invalid?`      | `boolean \| 'true' \| 'false'` |         | Marks the trigger invalid.                                 |

### FileTypeRule

Which file types a selection may hold: `allow` patterns, minus anything a `deny` pattern matches.

| Member   | Type                | Default | Description                                                       |
| -------- | ------------------- | ------- | ----------------------------------------------------------------- |
| `allow?` | `readonly string[]` |         | Patterns that may be selected unless a deny pattern also matches. |
| `deny?`  | `readonly string[]` |         | Patterns that always reject a matching file.                      |

### FileUploaderLabels

Every user-facing string of a `FileUploader`.

| Member    | Type                                             | Default                                            | Description                                                                                                   |
| --------- | ------------------------------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `choose`  | `string`                                         | `'Choose file', or 'Choose files' with `multiple`` | Text of the default trigger.                                                                                  |
| `hint`    | `string`                                         | `'Drag files here, or choose them.'`               | Drop instructions, shown while `drop` is on.                                                                  |
| `remove`  | `(name: string) => string`                       | `Remove ${name}`                                   | Name of the button that removes the file called `name`.                                                       |
| `list`    | `string`                                         | `'Selected files'`                                 | Name of the list of selected files.                                                                           |
| `summary` | `(count: number, bytes: number) => string`       |                                                    | The summary of the selection from the file count and their total size in bytes. For example `3 files, 12 kB`. |
| `status`  | `(accepted: number, rejected: number) => string` |                                                    | The announcement after a pick or drop. For example `2 files accepted, 1 rejected.`                            |
| `reason`  | `(rejection: FileRejection) => string`           |                                                    | Why a file was rejected, from the code and limit of its `FileRejection`.                                      |

### FileRejection

A rejected file. It carries a code and the limit that was hit, never English text.

| Member    | Type                | Default | Description                                                                             |
| --------- | ------------------- | ------- | --------------------------------------------------------------------------------------- |
| `file`    | `File`              |         | The rejected file.                                                                      |
| `code`    | `FileRejectionCode` |         | The check that rejected it.                                                             |
| `limit?`  | `number`            |         | The size in bytes (`file-too-large`) or the count (`too-many-files`) that was exceeded. |
| `reason?` | `string`            |         | The custom validator's own message, for `custom`.                                       |

### FileRejectionCode

Why a file was rejected.

```ts
type FileRejectionCode =
	'type-not-allowed' | 'type-denied' | 'file-too-large' | 'too-many-files' | 'custom';
```

### FileUploaderTriggerState

What the `trigger` snippet receives.

| Member     | Type                       | Default | Description                              |
| ---------- | -------------------------- | ------- | ---------------------------------------- |
| `props`    | `FileUploaderTriggerProps` |         | Spread onto your button.                 |
| `open`     | `() => void`               |         | Opens the file chooser, unless disabled. |
| `disabled` | `boolean`                  |         | Whether the uploader is disabled.        |

### FileUploaderTriggerProps

What `state.props` carries onto the trigger button: the Field wiring, its click and its part marker.

| Member                          | Type                           | Default | Description                                                           |
| ------------------------------- | ------------------------------ | ------- | --------------------------------------------------------------------- |
| `id?`                           | `string`                       |         | Id a Field label points at.                                           |
| `type`                          | `'button'`                     |         | Always `'button'`, so it never submits a form.                        |
| `disabled`                      | `boolean`                      |         | Whether the uploader is disabled.                                     |
| `aria-describedby?`             | `string`                       |         | Ids of the Field's description and errors.                            |
| `aria-errormessage?`            | `string`                       |         | Id of the Field's errors, set only while invalid.                     |
| `aria-invalid?`                 | `boolean \| 'true' \| 'false'` |         | Set while the Field has issues.                                       |
| `onclick`                       | `() => void`                   |         | Opens the file chooser.                                               |
| `data-ui-file-uploader-trigger` | `''`                           |         | Marks the button as the `trigger` part. Present, with an empty value. |

### FileUploaderChange

The change `onfileschange` reports.

| Member     | Type                       | Default | Description                                                                                                      |
| ---------- | -------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `files`    | `readonly File[]`          |         | The selection after the change.                                                                                  |
| `accepted` | `readonly File[]`          |         | The files this change accepted: the accepted part of a pick or drop, and empty for any other source.             |
| `rejected` | `readonly FileRejection[]` |         | The files this change rejected, with the check that rejected each. Empty for any other source than pick or drop. |
| `source`   | `FileUploaderChangeSource` |         | What caused the change.                                                                                          |
| `event?`   | `Event`                    |         | The change or drop event, for `pick` and `drop`.                                                                 |

### FileUploaderChangeSource

What changed the selection of a `FileUploader`.

```ts
type FileUploaderChangeSource = 'pick' | 'drop' | 'remove' | 'clear' | 'reset';
```

### FileValidationResult

What a custom `validateFile` returns: `{ valid: true }`, or `{ valid: false, reason }`.

Exactly one of these alternatives applies.

**Alternative 1**

| Member  | Type   | Default | Description       |
| ------- | ------ | ------- | ----------------- |
| `valid` | `true` |         | Accepts the file. |

**Alternative 2**

| Member   | Type     | Default | Description                            |
| -------- | -------- | ------- | -------------------------------------- |
| `valid`  | `false`  |         | Rejects the file.                      |
| `reason` | `string` |         | The message to show for the rejection. |

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### FileUploaderItemState

What the `item` snippet receives next to its file.

| Member        | Type         | Default | Description                                                          |
| ------------- | ------------ | ------- | -------------------------------------------------------------------- |
| `index`       | `number`     |         | Position of the file in the selection.                               |
| `remove`      | `() => void` |         | Removes the file, and moves focus to the neighbouring remove button. |
| `removeLabel` | `string`     |         | The name `labels.remove` gives the remove button of this file.       |

### ProgressBarProps

Props of `ProgressBar`: one accessible name and an optional value.

| Member   | Type     | Default | Description                                                         |
| -------- | -------- | ------- | ------------------------------------------------------------------- |
| `value?` | `number` |         | Current progress. Omit it to render the native indeterminate state. |
| `max?`   | `number` | `1`     | Upper bound for `value`.                                            |

Also takes every member of `NativeProgressProps`.

Takes exactly one alternative of `AccessibleName`.

### NativeProgressProps

Native progress attributes, minus those the component owns.

Also takes every `HTMLProgressAttributes` member except `children`, `value`, `max`, `role`, `aria-hidden`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-label`, `aria-labelledby`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

## Examples

### Single file

```svelte
<script lang="ts">
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';

	let single = $state<readonly File[]>([]);
</script>

<div class="width">
	<FileUploader name="statement" accept=".csv" drop={false} bind:files={single} />
	<p>files: {single.map((file) => file.name).join(', ') || 'none'}</p>
</div>
```

### Limits and rejections

```svelte
<script lang="ts">
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';

	let bound = $state<readonly File[]>([]);
	let events = $state<string[]>([]);
</script>

<div class="width">
	<FileUploader
		name="receipts"
		multiple
		maxFiles={3}
		maxFileSize={500_000}
		fileTypes={{ allow: ['image/*', '.pdf'], deny: ['image/svg+xml'] }}
		bind:files={bound}
		onfileschange={({ source, accepted, rejected }) =>
			(events = [`${source}: ${accepted.length} accepted, ${rejected.length} rejected`, ...events])}
	/>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### In a Field

```svelte
<script>
	import { Field } from '@tosic/uikit-svelte/field';
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';
</script>

<div class="width">
	<Field issues={[{ message: 'Attach the signed statement.' }]} required>
		{#snippet label()}Signed statement{/snippet}
		{#snippet control(props)}
			<FileUploader name="signed" accept=".pdf" {...props} />
		{/snippet}
		{#snippet description()}A PDF, up to 2 MB.{/snippet}
		{#snippet errors(issues)}
			{#each issues as issue (issue.message)}<p>{issue.message}</p>{/each}
		{/snippet}
	</Field>
</div>
```

### In a form

```svelte
<script lang="ts">
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';

	let submitted = $state('');
	let cleared = $state<FileUploader>();
</script>

<form
	class="width"
	onsubmit={(event) => {
		event.preventDefault();
		submitted = new FormData(event.currentTarget)
			.getAll('attachments')
			.map((entry) => (entry as File).name)
			.join(', ');
	}}
>
	<FileUploader name="attachments" multiple required bind:this={cleared} />
	<div class="row">
		<button type="submit">Submit</button>
		<button type="reset">Reset</button>
		<button type="button" onclick={() => cleared?.clear()}>Clear</button>
	</div>
	<p>submitted: {submitted || 'nothing yet'}</p>
</form>
```

### Upload progress

```svelte
<script lang="ts">
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';
	import { ProgressBar } from '@tosic/uikit-svelte/progress-bar';

	let uploads = $state<readonly File[]>([]);
	let progress = $state(0);
</script>

<div class="width">
	<FileUploader multiple bind:files={uploads}>
		{#snippet item(file, { remove, removeLabel })}
			<span class="grow">{file.name}</span>
			<ProgressBar aria-label={`Uploading ${file.name}`} value={progress} max={100} />
			<button type="button" data-ui-file-uploader-remove onclick={remove}>{removeLabel}</button>
		{/snippet}
	</FileUploader>
	<button type="button" onclick={() => (progress = Math.min(100, progress + 25))}>
		Advance upload
	</button>
</div>
```

### Custom trigger and hint

```svelte
<script>
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';
</script>

<div class="width">
	<FileUploader
		name="photos"
		accept="image/*"
		capture="environment"
		multiple
		labels={{ list: 'Valda foton', remove: (name) => `Ta bort ${name}` }}
	>
		{#snippet trigger({ props })}
			<button {...props}>Take a photo</button>
		{/snippet}
		{#snippet hint()}Drop photos here, or use the camera.{/snippet}
	</FileUploader>
</div>
```

### Disabled

```svelte
<script>
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';
</script>

<div class="width"><FileUploader disabled name="locked" /></div>
```
