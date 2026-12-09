# Textarea

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/field`, `@tosic/uikit-svelte/textarea`.

## API

### Field

A labelled form control with optional description and validation feedback. It generates the
control's `id` and the ARIA relationships between control, description and errors, and hands
them to the `control` snippet; spread them onto the control last so Field owns the final values.

Validation comes from `field` (a SvelteKit remote form field, or anything with an `issues()`
reader) or from `issues` (manually managed form data). The two are mutually exclusive and both
need an `errors` snippet, rendered only while there are issues.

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

### Textarea

A native `<textarea>` that keeps every attribute, handler, attachment and the browser's form
submission, and adds `bind:value`. Inside a Field, spread the `control` props last.

The component ships no CSS. A theme styles `[data-ui-textarea]`.

**Example**

```svelte
<Textarea name="notes" rows={4} bind:value={notes} />
```

**Props:** `TextareaProps`

### FieldProps<Issue = FieldIssue>

Props of `Field`. `field` and `issues` are mutually exclusive sources of validation.

```ts
type FieldProps<Issue = FieldIssue> = FieldBaseProps &
	(FieldWithoutValidation | FieldWithSource<Issue> | FieldWithIssues<Issue>);
```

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

Also takes every member of `Omit<HTMLAttributes<HTMLDivElement>, 'children'>`.

### FieldControlProps

What a `Field` hands its `control` snippet. Spread it onto the control last.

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

### TextareaProps

Props of `Textarea`. Other attributes, `class` included, go to the `<textarea>`.

| Member          | Type     | Default | Description                                                                       |
| --------------- | -------- | ------- | --------------------------------------------------------------------------------- |
| `value?`        | `string` |         | Current value. Bind with `bind:value`.                                            |
| `defaultValue?` | `string` |         | Initial value of an unbound textarea, and the value a native form reset restores. |

Also takes every member of `Omit< HTMLTextareaAttributes, 'children' \| 'value' \| 'defaultValue' \| 'defaultvalue' >`.

## Examples

### Default

```svelte
<script>
	import { Textarea } from '@tosic/uikit-svelte/textarea';
</script>

<div class="width">
	<Textarea name="notes" rows={4} placeholder="Add reconciliation notes" aria-label="Notes" />
</div>
```

### In a field

```svelte
<script>
	import { Field } from '@tosic/uikit-svelte/field';
	import { Textarea } from '@tosic/uikit-svelte/textarea';
</script>

<div class="width">
	<Field>
		{#snippet label()}Notes{/snippet}
		{#snippet control(props)}
			<Textarea name="notes" rows={4} {...props} />
		{/snippet}
		{#snippet description()}Kept with the transaction.{/snippet}
	</Field>
</div>
```
