# CheckboxGroup

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/checkbox-group`, `@tosic/uikit-svelte`.

## API

### CheckboxGroup

A group of native checkboxes, rendered from `options`, in a `<fieldset>` named by its `legend`.

Every checkbox shares one `name`, so the browser owns focus, form submission, validation and
reset; each checked option submits its `value`. `required` asks for at least one. Use `value`
with `bind:value` for observed selection, or `defaultValue` for a group that keeps its own; the
two are mutually exclusive. The optional `option` snippet replaces the content of an option's
label, so it must not contain interactive content; it never touches the input, its name, value,
ids or `aria-describedby`. A native form reset restores the selection the options had when they
mounted and updates `value`, but does not call `onvaluechange`.

Without a `name` the checkboxes submit nothing. While `required` and none is checked, each box
carries `required`, so put the "choose at least one" hint in the legend or description.

The consumer's `class` and every other attribute go to the root `<fieldset>`.

The component ships no CSS. A theme styles `[data-ui-checkbox-group]`, its parts and the
`data-state` (`checked` or `unchecked`) and `data-disabled` of each option; the root carries
`data-disabled` too.

**Example**

```svelte
<CheckboxGroup legend="Notify me by" name="channels" {options} bind:value />
```

**Props:** `CheckboxGroupProps`

### CheckboxGroupProps<Option extends CheckboxGroupOption = CheckboxGroupOption>

Props of `CheckboxGroup`: `value` or `defaultValue`, never both.

```ts
type CheckboxGroupProps<Option extends CheckboxGroupOption = CheckboxGroupOption> =
	CheckboxGroupControlledProps<Option> | CheckboxGroupDefaultProps<Option>;
```

### CheckboxGroupOption

One checkbox of a `CheckboxGroup`. Extra members are kept and reach the `option` snippet.

| Member         | Type      | Default | Description                                                                              |
| -------------- | --------- | ------- | ---------------------------------------------------------------------------------------- |
| `value`        | `string`  |         | Native checkbox value, submitted when the option is checked. Unique and non-empty.       |
| `label`        | `string`  |         | Visible text naming the checkbox, unless the `option` snippet renders the label instead. |
| `description?` | `string`  |         | Supporting text, referenced by the input's `aria-describedby`.                           |
| `disabled?`    | `boolean` | `false` | Disables only this option.                                                               |

### CheckboxGroupControlledProps<Option extends CheckboxGroupOption = CheckboxGroupOption>

`CheckboxGroup` props with `value`, for `bind:value`.

| Member           | Type                                                                  | Default | Description                                                                                                                                                    |
| ---------------- | --------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly Option[]`                                                   |         | The checkboxes to render. Keyed by `value`.                                                                                                                    |
| `option?`        | `Snippet<[Option, CheckboxGroupOptionState]>`                         |         | Renders the content of an option's label, given the option and its state. The input stays the group's.                                                         |
| `children?`      | `never`                                                               |         | Not available: options are data-driven, so there is nothing to compose.                                                                                        |
| `legend`         | `SnippetOrLabel`                                                      |         | The group's name: text, or a snippet for rich content. Rendered in the `<legend>`.                                                                             |
| `name?`          | `string`                                                              |         | Native name shared by every checkbox. Without one the checkboxes submit nothing.                                                                               |
| `form?`          | `string`                                                              |         | Id of a `<form>` the checkboxes belong to, when they are outside it.                                                                                           |
| `required?`      | `boolean`                                                             | `false` | Requires at least one checked option before the form submits. Each box carries `required` while none is checked, so put the hint in the legend or description. |
| `disabled?`      | `boolean`                                                             | `false` | Disables every option.                                                                                                                                         |
| `onvaluechange?` | `(value: readonly string[], event: CheckboxGroupChangeEvent) => void` |         | Called after a native change has updated the selected values, in the order they were checked.                                                                  |
| `value?`         | `readonly string[]`                                                   | `[]`    | Bindable selected values. Mutually exclusive with `defaultValue`.                                                                                              |
| `defaultValue?`  | `never`                                                               |         | Not available with `value`; use one or the other.                                                                                                              |

Also takes every member of `CheckboxGroupBaseProps<Option>`.

### CheckboxGroupOptionState

What the `option` snippet of a `CheckboxGroup` receives about the option it renders.

| Member     | Type      | Default | Description                                          |
| ---------- | --------- | ------- | ---------------------------------------------------- |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.  |
| `selected` | `boolean` |         | True when the item is part of the current selection. |

### SelectableItemState

State for items of a selectable collection: the collection state plus whether the item is selected.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### CheckboxGroupChangeEvent

The native change event of a `CheckboxGroup` option.

| Member          | Type               | Default | Description                      |
| --------------- | ------------------ | ------- | -------------------------------- |
| `currentTarget` | `HTMLInputElement` |         | The checkbox input that changed. |

Also takes every member of `Event`.

### CheckboxGroupBaseProps<Option extends CheckboxGroupOption>

Props shared by every way of holding the selection of a `CheckboxGroup`.

| Member           | Type                                                                  | Default | Description                                                                                                                                                    |
| ---------------- | --------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly Option[]`                                                   |         | The checkboxes to render. Keyed by `value`.                                                                                                                    |
| `option?`        | `Snippet<[Option, CheckboxGroupOptionState]>`                         |         | Renders the content of an option's label, given the option and its state. The input stays the group's.                                                         |
| `children?`      | `never`                                                               |         | Not available: options are data-driven, so there is nothing to compose.                                                                                        |
| `legend`         | `SnippetOrLabel`                                                      |         | The group's name: text, or a snippet for rich content. Rendered in the `<legend>`.                                                                             |
| `name?`          | `string`                                                              |         | Native name shared by every checkbox. Without one the checkboxes submit nothing.                                                                               |
| `form?`          | `string`                                                              |         | Id of a `<form>` the checkboxes belong to, when they are outside it.                                                                                           |
| `required?`      | `boolean`                                                             | `false` | Requires at least one checked option before the form submits. Each box carries `required` while none is checked, so put the hint in the legend or description. |
| `disabled?`      | `boolean`                                                             | `false` | Disables every option.                                                                                                                                         |
| `onvaluechange?` | `(value: readonly string[], event: CheckboxGroupChangeEvent) => void` |         | Called after a native change has updated the selected values, in the order they were checked.                                                                  |

Also takes every `HTMLFieldsetAttributes` member except `children`, `name`, `form`, `disabled`, `onchange`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### CheckboxGroupDefaultProps<Option extends CheckboxGroupOption = CheckboxGroupOption>

`CheckboxGroup` props with `defaultValue`, for a group that keeps its own selection.

| Member           | Type                                                                  | Default | Description                                                                                                                                                    |
| ---------------- | --------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly Option[]`                                                   |         | The checkboxes to render. Keyed by `value`.                                                                                                                    |
| `option?`        | `Snippet<[Option, CheckboxGroupOptionState]>`                         |         | Renders the content of an option's label, given the option and its state. The input stays the group's.                                                         |
| `children?`      | `never`                                                               |         | Not available: options are data-driven, so there is nothing to compose.                                                                                        |
| `legend`         | `SnippetOrLabel`                                                      |         | The group's name: text, or a snippet for rich content. Rendered in the `<legend>`.                                                                             |
| `name?`          | `string`                                                              |         | Native name shared by every checkbox. Without one the checkboxes submit nothing.                                                                               |
| `form?`          | `string`                                                              |         | Id of a `<form>` the checkboxes belong to, when they are outside it.                                                                                           |
| `required?`      | `boolean`                                                             | `false` | Requires at least one checked option before the form submits. Each box carries `required` while none is checked, so put the hint in the legend or description. |
| `disabled?`      | `boolean`                                                             | `false` | Disables every option.                                                                                                                                         |
| `onvaluechange?` | `(value: readonly string[], event: CheckboxGroupChangeEvent) => void` |         | Called after a native change has updated the selected values, in the order they were checked.                                                                  |
| `value?`         | `never`                                                               |         | Not available with `defaultValue`; use one or the other.                                                                                                       |
| `defaultValue?`  | `readonly string[]`                                                   | `[]`    | Initially selected values, restored by a native form reset.                                                                                                    |

Also takes every member of `CheckboxGroupBaseProps<Option>`.

## Examples

### Default

```svelte
<script lang="ts">
	import { CheckboxGroup } from '@tosic/uikit-svelte/checkbox-group';

	const channels = [
		{ value: 'email', label: 'Email', description: 'A weekly summary.' },
		{ value: 'sms', label: 'Text message', description: 'Only for security alerts.' },
		{ value: 'push', label: 'Push notification' },
		{ value: 'post', label: 'Post', disabled: true }
	];
</script>

<CheckboxGroup legend="Notify me by" name="channels" options={channels} defaultValue={['email']} />
```

### Bound

```svelte
<script module lang="ts">
	import { CheckboxGroup } from '@tosic/uikit-svelte/checkbox-group';

	const channels = [
		{ value: 'email', label: 'Email', description: 'A weekly summary.' },
		{ value: 'sms', label: 'Text message', description: 'Only for security alerts.' },
		{ value: 'push', label: 'Push notification' },
		{ value: 'post', label: 'Post', disabled: true }
	];
</script>

<script lang="ts">
	let selected = $state<readonly string[]>(['email']);
</script>

<CheckboxGroup
	legend="Notify me by"
	name="bound-channels"
	options={channels}
	bind:value={selected}
/>
<p>Selected: {selected.join(', ') || 'none'}</p>
```

### Required

```svelte
<script lang="ts">
	import { CheckboxGroup } from '@tosic/uikit-svelte/checkbox-group';

	const channels = [
		{ value: 'email', label: 'Email', description: 'A weekly summary.' },
		{ value: 'sms', label: 'Text message', description: 'Only for security alerts.' },
		{ value: 'push', label: 'Push notification' },
		{ value: 'post', label: 'Post', disabled: true }
	];
</script>

<form onsubmit={(event) => event.preventDefault()}>
	<CheckboxGroup legend="Notify me by" name="required-channels" options={channels} required />
	<button type="submit">Continue</button>
	<button type="reset">Reset</button>
</form>
```

### Custom option

```svelte
<script lang="ts">
	import { CheckboxGroup } from '@tosic/uikit-svelte/checkbox-group';

	const channels = [
		{ value: 'email', label: 'Email', description: 'A weekly summary.' },
		{ value: 'sms', label: 'Text message', description: 'Only for security alerts.' },
		{ value: 'push', label: 'Push notification' },
		{ value: 'post', label: 'Post', disabled: true }
	];
</script>

<CheckboxGroup
	legend="Notify me by"
	name="custom-channels"
	options={channels}
	defaultValue={['push']}
>
	{#snippet option(channel, state)}
		<strong>{channel.label}</strong>
		{#if state.selected}<em>(on)</em>{/if}
	{/snippet}
</CheckboxGroup>
```

### Disabled

```svelte
<script lang="ts">
	import { CheckboxGroup } from '@tosic/uikit-svelte/checkbox-group';

	const channels = [
		{ value: 'email', label: 'Email', description: 'A weekly summary.' },
		{ value: 'sms', label: 'Text message', description: 'Only for security alerts.' },
		{ value: 'push', label: 'Push notification' },
		{ value: 'post', label: 'Post', disabled: true }
	];
</script>

<CheckboxGroup
	legend="Notify me by"
	name="disabled-channels"
	options={channels}
	defaultValue={['email']}
	disabled
/>
```
