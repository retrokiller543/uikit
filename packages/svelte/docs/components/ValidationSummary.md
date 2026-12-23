# ValidationSummary

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`, `@tosic/uikit-svelte/field`, `@tosic/uikit-svelte/validation-summary`, `@tosic/uikit-svelte`.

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

### Input

A native `<input>` that keeps every attribute, handler, attachment and the browser's form
submission, and adds `bind:value`, `bind:checked` and `bind:files`. A `number` or `range` input
binds a number (`undefined` while empty or not yet a number, such as a lone `-`, which stays in
the field). SvelteKit remote form field props from `.as(...)` can be spread onto it. A native
form reset updates the bound values too. Inside a Field, spread the `control` props last.

The component ships no CSS. A theme styles `[data-ui-input]`.

**Example**

```svelte
<Input type="email" name="email" bind:value={email} />
```

**Props:** `InputProps`

### ValidationSummary

Summarizes a form's validation problems in a focusable alert and links each one to its field. Use
it next to a Field's inline errors, not instead of them. It renders nothing for an empty
`issues` list, never moves focus when issues change, and is announced when it appears because
an inserted `role="alert"` is spoken. After a failed submit the form may call
`navigator.focusSummary()`.

The alert is assertive and atomic, so every change to `issues` while it is shown is read out
again in full. Change `issues` on submit, not on every keystroke. The list updates in place, so
rebuilding equal issue objects does not re-insert the items. Moving focus to the summary reads
it too: either let the insertion announce it or call `focusSummary()`, not both.

Pass `createErrorNavigator()` as `navigator` to scroll to a target and focus its control. Without
one, links keep native fragment navigation. A `targetId` may name a control, a label or a Field;
hidden tabs, dialogs and wizard steps are not revealed. `onnavigate` reports every activation.

The `issue` snippet customizes the content of each link only, so it must not contain interactive
content. `class` and other attributes go to the root `<section>`.

**Example**

```svelte
<script lang="ts">
	const navigator = createErrorNavigator();
</script>

<ValidationSummary
	{navigator}
	issues={[{ targetId: 'name', label: 'Name', message: 'Enter a name.' }]}
/>
```

**Props:** `ValidationSummaryProps`

### createErrorNavigator

Creates a controller for jumping from a form's validation summary to the invalid fields.

Attach `summary` to the summary element, then call `focusSummary()` after a failed submit and
`navigate(id)` when a summary link is activated. `navigate` looks the id up in the document,
scrolls the element into view and focuses it, or, when it is not itself focusable, its first
visible enabled interactive descendant (a `<label>` resolves to its `for` control; a
`[data-ui-field]` ancestor is searched as a last resort). A non-focusable target receives a
temporary `tabindex="-1"` that is removed on blur. Both methods return a boolean and never throw
when nothing can be focused, so they are safe to call before mount or during SSR.

```ts
function createErrorNavigator(options?: ErrorNavigatorOptions): ErrorNavigator;
```

### ErrorNavigatorOptions

Options for `createErrorNavigator`. They are passed to `scrollIntoView` and read once.

| Option            | Type                    | Default     | Description                                                       |
| ----------------- | ----------------------- | ----------- | ----------------------------------------------------------------- |
| `scrollBehavior?` | `ScrollBehavior`        | `'auto'`    | Scroll animation used when revealing the summary or a target.     |
| `scrollBlock?`    | `ScrollLogicalPosition` | `'nearest'` | Vertical alignment used when revealing the summary or a target.   |
| `scrollInline?`   | `ScrollLogicalPosition` | `'nearest'` | Horizontal alignment used when revealing the summary or a target. |

### ErrorNavigator

Controller returned by `createErrorNavigator`.

| Member         | Type                            | Default | Description                                                                                                                                                                               |
| -------------- | ------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `summary`      | `Attachment<HTMLElement>`       |         | Attach to the validation summary element.                                                                                                                                                 |
| `focusSummary` | `() => boolean`                 |         | Scrolls to and focuses the attached summary. Returns false when it is unavailable, disconnected, hidden, or cannot acquire focus.                                                         |
| `navigate`     | `(targetId: string) => boolean` |         | Scrolls to a target and focuses it or its nearest interactive control. Returns false when the target is unavailable, disconnected, hidden, effectively disabled, or cannot acquire focus. |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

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

### InputProps

Props of `Input`: every native input attribute, with `value`, `checked` and `files` bindable.

Also takes every `HTMLInputAttributes` member except `children`.

### ValidationSummaryProps

Props of `ValidationSummary`. Other attributes, `class` included, go to the root `<section>`.

| Member          | Type                                              | Default                                                         | Description                                                                                                                                                            |
| --------------- | ------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `issues`        | `readonly ValidationSummaryIssue[]`               |                                                                 | The problems, in order. Nothing renders while this is empty.                                                                                                           |
| `issue?`        | `Snippet<[ValidationSummaryIssue]>`               |                                                                 | Renders the content of one issue's link in place of its label and message. It sits inside an `<a>`, so it must not contain interactive content.                        |
| `children?`     | `never`                                           |                                                                 | Not available: the data source owns the structure.                                                                                                                     |
| `title?`        | `SnippetOrLabel`                                  |                                                                 | Visible heading: text, or a snippet for rich content. Unset, it counts the issues in English: "There are 2 problems". It names the alert.                              |
| `context?`      | `string`                                          | `'Review the fields below and correct the highlighted issues.'` | Instruction between the heading and the list.                                                                                                                          |
| `headingLevel?` | `2 \| 3 \| 4 \| 5 \| 6`                           | `2`                                                             | Level of the heading.                                                                                                                                                  |
| `navigator?`    | `ErrorNavigator`                                  |                                                                 | Controller that scrolls to and focuses a link's target, and lets the form focus the summary after a failed submit. Without it a link keeps native fragment navigation. |
| `onnavigate?`   | `(event: ValidationSummaryNavigateEvent) => void` |                                                                 | Called when an issue link is activated, whether or not a navigator took the click.                                                                                     |

Also takes every member of `NativeSummaryProps`.

### NativeSummaryProps

Native `<section>` attributes, minus those the summary owns.

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `title`, `role`, `tabindex`, `aria-label`, `aria-labelledby`, `aria-describedby`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### ValidationSummarySource

The data a `ValidationSummary` renders.

| Member   | Type                                | Default | Description                                                  |
| -------- | ----------------------------------- | ------- | ------------------------------------------------------------ |
| `issues` | `readonly ValidationSummaryIssue[]` |         | The problems, in order. Nothing renders while this is empty. |

### ValidationSummaryIssue

One problem listed by a `ValidationSummary`: a `FieldIssue` that says where to go.

| Member     | Type                            | Default | Description                                                                      |
| ---------- | ------------------------------- | ------- | -------------------------------------------------------------------------------- |
| `message`  | `string`                        |         | Text for the user.                                                               |
| `path?`    | `readonly (string \| number)[]` |         | Where in the form data the problem is.                                           |
| `targetId` | `string`                        |         | Id of the invalid control, its label or its Field; the issue's link points here. |
| `label?`   | `string`                        |         | Name of the field, shown before the message when no `issue` template is given.   |

### ValidationSummaryTemplates

How a `ValidationSummary` lets a consumer customize its links.

| Member   | Type                                | Default | Description                                                                                                                                     |
| -------- | ----------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `issue?` | `Snippet<[ValidationSummaryIssue]>` |         | Renders the content of one issue's link in place of its label and message. It sits inside an `<a>`, so it must not contain interactive content. |

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### ValidationSummaryNavigateEvent

What `onnavigate` reports when an issue link is activated.

| Member          | Type                     | Default | Description                                                                          |
| --------------- | ------------------------ | ------- | ------------------------------------------------------------------------------------ |
| `issue`         | `ValidationSummaryIssue` |         | The issue whose link was activated.                                                  |
| `targetId`      | `string`                 |         | The id the link points at.                                                           |
| `currentTarget` | `HTMLAnchorElement`      |         | The activated issue link.                                                            |
| `originalEvent` | `MouseEvent`             |         | The click that activated the link.                                                   |
| `successful`    | `boolean \| undefined`   |         | What `navigator.navigate` returned, or `undefined` when no navigator took the click. |

## Examples

### Form with navigation

```svelte
<script lang="ts">
	import { ValidationSummary } from '@tosic/uikit-svelte/validation-summary';
	import { Field, Input } from '@tosic/uikit-svelte/field';

	import { createErrorNavigator } from '@tosic/uikit-svelte/attachments';

	const navigator = createErrorNavigator({ scrollBehavior: 'smooth' });
	const issues = [
		{ targetId: 'story-name', label: 'Account name', message: 'Enter an account name.' },
		{ targetId: 'story-balance', label: 'Opening balance', message: 'Enter a valid balance.' }
	];
	let submitted = $state(false);
	let navigated = $state<string>();
	function submit(event: SubmitEvent): void {
		event.preventDefault();
		// The first failed submit inserts the alert, which is announced: do not also focus it, or it is
		// read twice. A later failed submit changes nothing in the DOM, so focus the summary then.
		if (submitted) navigator.focusSummary();
		else submitted = true;
	}
</script>

<form class="column" onsubmit={submit} novalidate>
	{#if submitted}
		<ValidationSummary {issues} {navigator} onnavigate={({ targetId }) => (navigated = targetId)} />
	{/if}
	<Field controlId="story-name" issues={submitted ? [issues[0]] : []}>
		{#snippet label()}Account name{/snippet}
		{#snippet control(props)}<Input name="name" {...props} />{/snippet}
		{#snippet errors(list)}{#each list as issue (issue.message)}<p>
					{issue.message}
				</p>{/each}{/snippet}
	</Field>
	<Field controlId="story-balance" issues={submitted ? [issues[1]] : []}>
		{#snippet label()}Opening balance{/snippet}
		{#snippet control(props)}<Input name="balance" {...props} />{/snippet}
		{#snippet errors(list)}{#each list as issue (issue.message)}<p>
					{issue.message}
				</p>{/each}{/snippet}
	</Field>
	<button type="submit">Save account</button>
	<p>last target: {navigated ?? 'none'}</p>
</form>
```

### Custom issue content

```svelte
<script lang="ts">
	import { ValidationSummary } from '@tosic/uikit-svelte/validation-summary';

	const issues = [
		{ targetId: 'story-name', label: 'Account name', message: 'Enter an account name.' },
		{ targetId: 'story-balance', label: 'Opening balance', message: 'Enter a valid balance.' }
	];
</script>

<ValidationSummary
	{issues}
	title="Check your answers"
	context="Two answers need a change."
	headingLevel={3}
>
	{#snippet issue(item)}<em>{item.label}</em>: {item.message}{/snippet}
</ValidationSummary>
```
