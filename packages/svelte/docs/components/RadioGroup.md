# RadioGroup

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/radio-group`, `@tosic/uikit-svelte`.

## API

### RadioGroup

A group of native radios, rendered from `options`, in a `<fieldset>` named by its `legend`.

Every radio shares one `name`, so the browser owns arrow-key movement, tab order, validation
(`required`), form submission and reset. Use `value` with `bind:value` for observed selection, or
`defaultValue` for a group that keeps its own; the two are mutually exclusive. The optional
`option` snippet replaces the content of an option's label. It never touches the input, its
name, value, ids or `aria-describedby`. The snippet renders inside the `<label>`, so it must not
contain interactive content. A native form reset restores the selection the options had when
they mounted and updates `value`, but does not call `onvaluechange`.

The consumer's `class` and every other attribute go to the root `<fieldset>`.

The component ships no CSS. A theme styles `[data-ui-radio-group]`, its parts and the
`data-state` (`checked` or `unchecked`) and `data-disabled` of each option; the root carries
`data-disabled` too.

**Example**

```svelte
<RadioGroup legend="Currency" name="currency" {options} bind:value required />
```

**Props:** `RadioGroupProps`

### RadioGroupProps<Option extends RadioGroupOption = RadioGroupOption>

Props of `RadioGroup`: `value` or `defaultValue`, never both.

```ts
type RadioGroupProps<Option extends RadioGroupOption = RadioGroupOption> =
	RadioGroupControlledProps<Option> | RadioGroupDefaultProps<Option>;
```

### RadioGroupOption

One radio of a `RadioGroup`. Extra members are kept and reach the `option` snippet.

| Member         | Type      | Default | Description                                                                           |
| -------------- | --------- | ------- | ------------------------------------------------------------------------------------- |
| `value`        | `string`  |         | Native radio value, submitted when the option is selected. Unique and non-empty.      |
| `label`        | `string`  |         | Visible text naming the radio, unless the `option` snippet renders the label instead. |
| `description?` | `string`  |         | Supporting text, referenced by the input's `aria-describedby`.                        |
| `disabled?`    | `boolean` | `false` | Disables only this option.                                                            |

### RadioGroupControlledProps<Option extends RadioGroupOption = RadioGroupOption>

`RadioGroup` props with `value`, for `bind:value`.

| Member           | Type                                                    | Default | Description                                                                                                                 |
| ---------------- | ------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly Option[]`                                     |         | The radios to render. Keyed by `value`.                                                                                     |
| `option?`        | `Snippet<[Option, RadioGroupOptionState]>`              |         | Renders the content of an option's label, given the option and its state. The input stays the group's.                      |
| `children?`      | `never`                                                 |         | Not available: options are data-driven, so there is nothing to compose.                                                     |
| `legend`         | `SnippetOrLabel`                                        |         | The group's name: text, or a snippet for rich content. Rendered in the `<legend>`.                                          |
| `name?`          | `string`                                                |         | Native name shared by every radio. Defaults to a generated name, so the radios group; pass one to submit under a known key. |
| `form?`          | `string`                                                |         | Id of a `<form>` the radios belong to, when they are outside it.                                                            |
| `required?`      | `boolean`                                               | `false` | Requires a selection before the form submits.                                                                               |
| `disabled?`      | `boolean`                                               | `false` | Disables every option.                                                                                                      |
| `onvaluechange?` | `(value: string, event: RadioGroupChangeEvent) => void` |         | Called after a native change has updated the selected value.                                                                |
| `value?`         | `string`                                                |         | Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`.                     |
| `defaultValue?`  | `never`                                                 |         | Not available with `value`; use one or the other.                                                                           |

Also takes every member of `RadioGroupBaseProps<Option>`.

### RadioGroupOptionState

What the `option` snippet of a `RadioGroup` receives about the option it renders.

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

### RadioGroupChangeEvent

The native change event of a `RadioGroup` option.

| Member          | Type               | Default | Description                           |
| --------------- | ------------------ | ------- | ------------------------------------- |
| `currentTarget` | `HTMLInputElement` |         | The radio input that became selected. |

Also takes every member of `Event`.

### RadioGroupBaseProps<Option extends RadioGroupOption>

Props shared by every way of holding the selection of a `RadioGroup`.

| Member           | Type                                                    | Default | Description                                                                                                                 |
| ---------------- | ------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly Option[]`                                     |         | The radios to render. Keyed by `value`.                                                                                     |
| `option?`        | `Snippet<[Option, RadioGroupOptionState]>`              |         | Renders the content of an option's label, given the option and its state. The input stays the group's.                      |
| `children?`      | `never`                                                 |         | Not available: options are data-driven, so there is nothing to compose.                                                     |
| `legend`         | `SnippetOrLabel`                                        |         | The group's name: text, or a snippet for rich content. Rendered in the `<legend>`.                                          |
| `name?`          | `string`                                                |         | Native name shared by every radio. Defaults to a generated name, so the radios group; pass one to submit under a known key. |
| `form?`          | `string`                                                |         | Id of a `<form>` the radios belong to, when they are outside it.                                                            |
| `required?`      | `boolean`                                               | `false` | Requires a selection before the form submits.                                                                               |
| `disabled?`      | `boolean`                                               | `false` | Disables every option.                                                                                                      |
| `onvaluechange?` | `(value: string, event: RadioGroupChangeEvent) => void` |         | Called after a native change has updated the selected value.                                                                |

Also takes every `HTMLFieldsetAttributes` member except `children`, `name`, `form`, `disabled`, `onchange`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### RadioGroupDefaultProps<Option extends RadioGroupOption = RadioGroupOption>

`RadioGroup` props with `defaultValue`, for a group that keeps its own selection.

| Member           | Type                                                    | Default | Description                                                                                                                 |
| ---------------- | ------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly Option[]`                                     |         | The radios to render. Keyed by `value`.                                                                                     |
| `option?`        | `Snippet<[Option, RadioGroupOptionState]>`              |         | Renders the content of an option's label, given the option and its state. The input stays the group's.                      |
| `children?`      | `never`                                                 |         | Not available: options are data-driven, so there is nothing to compose.                                                     |
| `legend`         | `SnippetOrLabel`                                        |         | The group's name: text, or a snippet for rich content. Rendered in the `<legend>`.                                          |
| `name?`          | `string`                                                |         | Native name shared by every radio. Defaults to a generated name, so the radios group; pass one to submit under a known key. |
| `form?`          | `string`                                                |         | Id of a `<form>` the radios belong to, when they are outside it.                                                            |
| `required?`      | `boolean`                                               | `false` | Requires a selection before the form submits.                                                                               |
| `disabled?`      | `boolean`                                               | `false` | Disables every option.                                                                                                      |
| `onvaluechange?` | `(value: string, event: RadioGroupChangeEvent) => void` |         | Called after a native change has updated the selected value.                                                                |
| `value?`         | `never`                                                 |         | Not available with `defaultValue`; use one or the other.                                                                    |
| `defaultValue?`  | `string`                                                |         | Initially selected value, restored by a native form reset.                                                                  |

Also takes every member of `RadioGroupBaseProps<Option>`.

## Examples

### Default

```svelte
<script lang="ts">
	import { RadioGroup } from '@tosic/uikit-svelte/radio-group';

	const plans = [
		{ value: 'free', label: 'Free', description: 'One project, community support.' },
		{ value: 'team', label: 'Team', description: 'Unlimited projects and shared workspaces.' },
		{ value: 'enterprise', label: 'Enterprise', disabled: true }
	];
</script>

<RadioGroup legend="Plan" name="plan" options={plans} defaultValue="free" />
```

### Bound

```svelte
<script module lang="ts">
	import { RadioGroup } from '@tosic/uikit-svelte/radio-group';

	const plans = [
		{ value: 'free', label: 'Free', description: 'One project, community support.' },
		{ value: 'team', label: 'Team', description: 'Unlimited projects and shared workspaces.' },
		{ value: 'enterprise', label: 'Enterprise', disabled: true }
	];
</script>

<script lang="ts">
	let plan = $state<string | undefined>('team');
</script>

<RadioGroup legend="Plan" name="bound-plan" options={plans} bind:value={plan} />
<p>Selected: {plan ?? 'none'}</p>
```

### Required

```svelte
<script lang="ts">
	import { RadioGroup } from '@tosic/uikit-svelte/radio-group';

	const plans = [
		{ value: 'free', label: 'Free', description: 'One project, community support.' },
		{ value: 'team', label: 'Team', description: 'Unlimited projects and shared workspaces.' },
		{ value: 'enterprise', label: 'Enterprise', disabled: true }
	];
</script>

<form onsubmit={(event) => event.preventDefault()}>
	<RadioGroup legend="Plan" name="required-plan" options={plans} required />
	<button type="submit">Continue</button>
	<button type="reset">Reset</button>
</form>
```

### Custom option

```svelte
<script lang="ts">
	import { RadioGroup } from '@tosic/uikit-svelte/radio-group';

	const plans = [
		{ value: 'free', label: 'Free', description: 'One project, community support.' },
		{ value: 'team', label: 'Team', description: 'Unlimited projects and shared workspaces.' },
		{ value: 'enterprise', label: 'Enterprise', disabled: true }
	];
</script>

<RadioGroup legend="Plan" name="custom-plan" options={plans} defaultValue="free">
	{#snippet option(plan, state)}
		<strong>{plan.label}</strong>
		{#if state.selected}<em>(current)</em>{/if}
	{/snippet}
</RadioGroup>
```

### Disabled

```svelte
<script lang="ts">
	import { RadioGroup } from '@tosic/uikit-svelte/radio-group';

	const plans = [
		{ value: 'free', label: 'Free', description: 'One project, community support.' },
		{ value: 'team', label: 'Team', description: 'Unlimited projects and shared workspaces.' },
		{ value: 'enterprise', label: 'Enterprise', disabled: true }
	];
</script>

<RadioGroup legend="Plan" name="disabled-plan" options={plans} defaultValue="team" disabled />
```
