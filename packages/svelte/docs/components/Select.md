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
its own; the two are mutually exclusive. `placeholder` adds a disabled, empty first option,
selected while there is no value. A native form reset restores the value the select had when it
mounted and updates `value`. Native `onchange` runs after `value` has been updated.

`<option>` holds text only, so there is no `option` snippet: options cannot be templated.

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

```ts
type SelectControlledProps<Value extends string = string> = SelectBaseProps<Value> & {
	value?: NoInfer<Value>;
	defaultValue?: never;
};
```

### SelectNativeProps

Native `<select>` attributes, minus those the Select owns.

Also takes every `HTMLSelectAttributes` member except `children`, `value`, `defaultValue`, `multiple`.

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

### SelectBaseProps<Value extends string>

Props every `Select` takes, however it holds its value.

```ts
type SelectBaseProps<Value extends string> = SelectNativeProps &
	DataDrivenAuthoring<{
		options: readonly (SelectOption<Value> | SelectOptionGroup<Value>)[];
	}> & {
		placeholder?: string;
	};
```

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

```ts
type SelectDefaultProps<Value extends string = string> = SelectBaseProps<Value> & {
	value?: never;
	defaultValue?: NoInfer<Value>;
};
```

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
