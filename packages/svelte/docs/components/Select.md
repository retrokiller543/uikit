# Select

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/select`, `@tosic/uikit-svelte`.

## API

### Select

A native `<select>` rendered from `options`, where an entry with its own `options` becomes an
`<optgroup>`. The browser owns the popup, keyboard, mobile pickers, validation (`required`), form
submission and reset, so prefer it for finite single choice in forms. For a popup you can
style, or rich option content, use Combobox.

Use `value` with `bind:value` for observed selection, or `defaultValue` for a select that keeps
its own; the two are mutually exclusive. Option values are strings; map other types yourself.
Native `onchange` runs after `value` has been updated.

`placeholder` adds an empty first option, selected while there is no value. With `required` it
is disabled, so the form does not submit until a real option is chosen. Without `required` it
stays selectable, so users can clear the choice, and it submits an empty value. Without a
placeholder and without a value, the browser selects the first enabled option on mount and
`value` is updated to match. A native form reset restores the value the select had when it
mounted, or the first enabled option without a placeholder, and updates `value`.

`<option>` holds text only, so there is no `option` snippet: options cannot be templated. There
is no `multiple`, because multiple selection belongs to Combobox, and no `size`, because a Select
is a dropdown, not a list box. Inside a Field, spread the `control` props last.

The consumer's `class` and every other attribute go to the `<select>`, so it works as a Field
control. The component ships no CSS. A theme styles `[data-ui-select]`, its `data-placeholder`
state and `[data-ui-select-placeholder]`.

**Example**

```svelte
<Select name="currency" placeholder="Choose a currency" {options} bind:value required />
```

**Props:** `SelectProps`

### SelectProps<Value extends string = string>

Props of `Select`: `value` or `defaultValue`, never both.

```ts
type SelectProps<Value extends string = string> =
	SelectControlledProps<Value> | SelectDefaultProps<Value>;
```

### SelectControlledProps<Value extends string = string>

`Select` props with `value`, for `bind:value`.

| Member          | Type                                                           | Default | Description                                                                                                                                                                                                                                    |
| --------------- | -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder?`  | `string`                                                       |         | Text of an empty first option, selected while there is no value. With `required` it is disabled and the form does not submit while it is selected; otherwise it stays selectable so users can clear the choice, and it submits an empty value. |
| `options`       | `readonly (SelectOption<Value> \| SelectOptionGroup<Value>)[]` |         | Options and option groups, in order.                                                                                                                                                                                                           |
| `children?`     | `never`                                                        |         | Not available: the data source owns the structure.                                                                                                                                                                                             |
| `onchange?`     | `(event: SelectChangeEvent) => void`                           |         | Called with the native change event after `value` has been updated.                                                                                                                                                                            |
| `value?`        | `NoInfer<Value>`                                               |         | Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`.                                                                                                                                        |
| `defaultValue?` | `never`                                                        |         | Not available with `value`; use one or the other.                                                                                                                                                                                              |

Also takes every member of `SelectBaseProps<Value>`.

### SelectNativeProps

Native `<select>` attributes, minus those the Select owns. `multiple` and `size` are left out: a Select is a single-choice dropdown.

Also takes every `HTMLSelectAttributes` member except `children`, `value`, `defaultValue`, `multiple`, `size`, `onchange`.

### SelectOption<Value extends string = string>

One `<option>` of a `Select`.

| Member      | Type      | Default | Description                                                                                  |
| ----------- | --------- | ------- | -------------------------------------------------------------------------------------------- |
| `value`     | `Value`   |         | Submitted and bound value. Unique and non-empty: the empty value belongs to the placeholder. |
| `label`     | `string`  |         | Text of the option.                                                                          |
| `disabled?` | `boolean` | `false` | Disables this option alone.                                                                  |

### SelectOptionGroup<Value extends string = string>

An `<optgroup>` of a `Select`: a labelled run of options.

| Member      | Type                             | Default | Description                                  |
| ----------- | -------------------------------- | ------- | -------------------------------------------- |
| `label`     | `string`                         |         | Label of the group, shown above its options. |
| `options`   | `readonly SelectOption<Value>[]` |         | The options of the group, in order.          |
| `disabled?` | `boolean`                        | `false` | Disables every option of the group.          |

### SelectChangeEvent

The native change event of a `Select`.

| Member          | Type                | Default | Description         |
| --------------- | ------------------- | ------- | ------------------- |
| `currentTarget` | `HTMLSelectElement` |         | The select element. |

Also takes every member of `Event`.

### SelectBaseProps<Value extends string>

Props every `Select` takes, however it holds its value.

| Member         | Type                                                           | Default | Description                                                                                                                                                                                                                                    |
| -------------- | -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder?` | `string`                                                       |         | Text of an empty first option, selected while there is no value. With `required` it is disabled and the form does not submit while it is selected; otherwise it stays selectable so users can clear the choice, and it submits an empty value. |
| `options`      | `readonly (SelectOption<Value> \| SelectOptionGroup<Value>)[]` |         | Options and option groups, in order.                                                                                                                                                                                                           |
| `children?`    | `never`                                                        |         | Not available: the data source owns the structure.                                                                                                                                                                                             |
| `onchange?`    | `(event: SelectChangeEvent) => void`                           |         | Called with the native change event after `value` has been updated.                                                                                                                                                                            |

Also takes every member of `SelectNativeProps`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### SelectDefaultProps<Value extends string = string>

`Select` props with `defaultValue`, for a select that keeps its own value.

| Member          | Type                                                           | Default | Description                                                                                                                                                                                                                                    |
| --------------- | -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder?`  | `string`                                                       |         | Text of an empty first option, selected while there is no value. With `required` it is disabled and the form does not submit while it is selected; otherwise it stays selectable so users can clear the choice, and it submits an empty value. |
| `options`       | `readonly (SelectOption<Value> \| SelectOptionGroup<Value>)[]` |         | Options and option groups, in order.                                                                                                                                                                                                           |
| `children?`     | `never`                                                        |         | Not available: the data source owns the structure.                                                                                                                                                                                             |
| `onchange?`     | `(event: SelectChangeEvent) => void`                           |         | Called with the native change event after `value` has been updated.                                                                                                                                                                            |
| `value?`        | `never`                                                        |         | Not available with `defaultValue`; use one or the other.                                                                                                                                                                                       |
| `defaultValue?` | `NoInfer<Value>`                                               |         | Initially selected value, restored by a native form reset.                                                                                                                                                                                     |

Also takes every member of `SelectBaseProps<Value>`.

## Examples

### Bound

```svelte
<script module lang="ts">
	import { Select } from '@tosic/uikit-svelte/select';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar' },
		{ value: 'gbp', label: 'Pound', disabled: true }
	];
</script>

<script lang="ts">
	let currency = $state<string | undefined>('eur');
</script>

<div class="width">
	<label for="bound-currency">Currency</label>
	<Select id="bound-currency" name="currency" options={currencies} bind:value={currency} />
	<p>value: {currency ?? 'none'}</p>
</div>
```

### Option groups

```svelte
<script lang="ts">
	import { Select } from '@tosic/uikit-svelte/select';

	const regions = [
		{
			label: 'Nordic',
			options: [
				{ value: 'sek', label: 'Swedish krona' },
				{ value: 'nok', label: 'Norwegian krone' }
			]
		},
		{
			label: 'Elsewhere',
			options: [
				{ value: 'eur', label: 'Euro' },
				{ value: 'usd', label: 'US dollar' }
			]
		}
	];
</script>

<div class="width">
	<label for="grouped-currency">Currency</label>
	<Select id="grouped-currency" name="currency" options={regions} defaultValue="nok" />
</div>
```

### Placeholder and required

```svelte
<script module lang="ts">
	import { Select } from '@tosic/uikit-svelte/select';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar' },
		{ value: 'gbp', label: 'Pound', disabled: true }
	];
</script>

<script lang="ts">
	let submitted = $state('');
</script>

<form
	class="width"
	onsubmit={(event) => {
		event.preventDefault();
		submitted = new FormData(event.currentTarget).get('currency')?.toString() ?? '';
	}}
>
	<label for="required-currency">Currency</label>
	<Select
		id="required-currency"
		name="currency"
		placeholder="Choose a currency"
		options={currencies}
		required
	/>
	<div class="row">
		<button type="submit">Submit</button>
		<button type="reset">Reset</button>
	</div>
	<p>submitted: {submitted || 'nothing yet'}</p>
</form>
```

### Disabled

```svelte
<script lang="ts">
	import { Select } from '@tosic/uikit-svelte/select';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar' },
		{ value: 'gbp', label: 'Pound', disabled: true }
	];
</script>

<div class="width">
	<label for="disabled-currency">Currency</label>
	<Select id="disabled-currency" options={currencies} defaultValue="sek" disabled />
</div>
```
