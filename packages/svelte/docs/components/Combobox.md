# Combobox

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/combobox`, `@tosic/uikit-svelte`.

## API

### Combobox

A select-only combobox: a `<button role="combobox">` showing the selected option's label, which
opens a floating listbox of `options`. Use it where a native Select cannot do the job, such as a
popup you style yourself or rich option content; otherwise prefer Select. The `option` snippet
replaces an option's content. It renders inside the `role="option"` element, so it must not
contain interactive content.

Use `value` with `bind:value` for observed selection, or `defaultValue` for a combobox that keeps
its own; the two are mutually exclusive. `onvaluechange` receives the new and previous value, the
chosen option (with its `data`) and whether the pointer or the keyboard chose it. It is not
called for a parent's `value` or a form reset. A `value` that is not in `options` shows the
placeholder and is still submitted, so it can arrive before its options do.

Focus stays on the button; the active option is announced through `aria-activedescendant`.
Closed, ArrowDown, ArrowUp, Enter and Space open the listbox on the selected option, Home and End
on the first and last, and typing on the next match after the selected option. Open, the arrows, Home, End, PageUp and
PageDown move the active option without wrapping and skip disabled ones; typing jumps to the
next label or keyword match; Enter, Space, Alt+ArrowUp and Tab select the active option and
close; Escape, a press outside or leaving the button closes without selecting.

Name it like a native control: a `<label for>` matching `id` (a Field's `control` props do
this), `aria-labelledby` or `aria-label`. The listbox takes the same name.

A visually hidden input carries the value for the form: `name`, `form`, `required` and
`disabled` apply to it. It fires bubbling `input` and `change` events after the user's change,
and a native form reset restores the value the combobox had when it mounted and updates
`value`. When the form blocks an empty required combobox, focus goes to the button.

The consumer's `class` goes to the root element; every other attribute, and `id`, goes to the
button. Its `onclick`, `onkeydown` and `onblur` run first; preventing the default of a click or
key press skips the combobox's own handling.

Structural CSS only: the hidden input, the listbox's own scrolling and a user agent focus
outline on the active option. A theme styles `[data-ui-combobox]` with `data-open` and
`data-disabled`, its trigger and value (`data-placeholder`), the listbox
(`[data-ui-combobox-listbox]`, a native popover rendered right after the trigger; the floating
layer adds `data-kind="listbox"` and `data-placement`, and `:popover-open` matches it while shown)
and each `[data-ui-combobox-option]` with `data-active`, `data-selected` and `data-disabled`.

**Example**

```svelte
<label for="currency">Currency</label>
<Combobox id="currency" name="currency" placeholder="Choose" {options} bind:value>
	{#snippet option(currency, state)}
		{currency.label} <small>{currency.data?.code}</small>
		{#if state.selected}<span aria-hidden="true">✓</span>{/if}
	{/snippet}
</Combobox>
```

**Props:** `ComboboxProps`

### ComboboxProps<Value extends string = string, Data = unknown>

Props of `Combobox`. Select-only single selection; `value` or `defaultValue`, never both.

```ts
type ComboboxProps<Value extends string = string, Data = unknown> = ComboboxSelectOnlyProps<
	Value,
	Data
>;
```

### ComboboxSelectOnlyProps<Value extends string = string, Data = unknown>

Select-only `Combobox` props: a `<button role="combobox">` that opens a listbox of the
options and selects one value.

| Member           | Type                                                              | Default | Description                                                                                       |
| ---------------- | ----------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `onvaluechange?` | `(change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void` |         | Called after the user chose a different option. Not called by a form reset or a parent's `value`. |

Also takes every member of `ComboboxTriggerAttributes` and every member of `ComboboxBaseProps<Value, Data>`.

Takes exactly one of `ComboboxControlledValue<NoInfer<Value>>` or `ComboboxDefaultValue<NoInfer<Value>>`.

### ComboboxTriggerAttributes

Native `<button>` attributes of the select-only trigger, minus those the combobox owns.

Also takes every `HTMLButtonAttributes` member except `children`, `type`, `role`, `value`, `name`, `form`, `disabled`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-haspopup`, `aria-required`.

### ComboboxOption<Value extends string = string, Data = unknown>

One option of a `Combobox`.

| Member      | Type                | Default | Description                                                                              |
| ----------- | ------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `value`     | `Value`             |         | Stable, non-empty, unique identity; it is what the combobox's `value` holds and submits. |
| `label`     | `string`            |         | Text of the option, shown in the trigger once selected and matched by typeahead.         |
| `disabled?` | `boolean`           | `false` | Keeps the option visible but stops it from being activated or selected.                  |
| `keywords?` | `readonly string[]` |         | Extra words typeahead matches, such as a currency code.                                  |
| `data?`     | `Data`              |         | Consumer data, kept for the `option` snippet and `onvaluechange`.                        |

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

### ComboboxControlledValue<Value>

A single selection held in a bindable `value`.

| Member          | Type    | Default | Description                                                                                             |
| --------------- | ------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `value?`        | `Value` |         | Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`. |
| `defaultValue?` | `never` |         | Not available with `value`; use one or the other.                                                       |

### ComboboxChange<Value extends string = string, Data = unknown>

The change of a single-value `Combobox`, after the user chose a different option.

| Member          | Type                          | Default | Description                           |
| --------------- | ----------------------------- | ------- | ------------------------------------- |
| `value`         | `Value`                       |         | The selected value after the change.  |
| `previousValue` | `Value \| undefined`          |         | The selected value before the change. |
| `option`        | `ComboboxOption<Value, Data>` |         | The option that was chosen.           |
| `source`        | `ComboboxChangeSource`        |         | The interaction that chose it.        |

### ComboboxChangeSource

The interaction that changed a `Combobox`.

```ts
type ComboboxChangeSource = 'pointer' | 'keyboard';
```

### ComboboxDefaultValue<Value>

A single selection the combobox keeps itself, starting from `defaultValue`.

| Member          | Type    | Default | Description                                                |
| --------------- | ------- | ------- | ---------------------------------------------------------- |
| `value?`        | `never` |         | Not available with `defaultValue`; use one or the other.   |
| `defaultValue?` | `Value` |         | Initially selected value, restored by a native form reset. |

### ComboboxBaseProps<Value extends string, Data>

Props every `Combobox` takes, whatever its mode.

| Member         | Type                                                                            | Default | Description                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`      | `readonly ComboboxOption<Value, Data>[]`                                        |         | The options, in order. Their `value`s must be non-empty and unique.                                                                             |
| `option?`      | `Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxOptionState]>` |         | Renders an option's content in place of its `label`. It renders inside the `role="option"` element, so it must not contain interactive content. |
| `children?`    | `never`                                                                         |         | Not available: the data source owns the structure.                                                                                              |
| `open?`        | `boolean`                                                                       | `false` | Bindable: whether the listbox is shown. Ignored while `disabled`.                                                                               |
| `placeholder?` | `string`                                                                        |         | Text shown while no option is selected.                                                                                                         |
| `name?`        | `string`                                                                        |         | Name the selected value is submitted under. Without it, nothing is submitted.                                                                   |
| `form?`        | `string`                                                                        |         | Id of a `<form>` the combobox belongs to, when it is outside it.                                                                                |
| `required?`    | `boolean`                                                                       | `false` | Requires a selection before the form submits.                                                                                                   |
| `disabled?`    | `boolean`                                                                       | `false` | Disables the combobox; its value is not submitted.                                                                                              |

### ComboboxSource<Value extends string, Data>

The data a `Combobox` renders, and how its options can be customized.

| Member      | Type                                                                            | Default | Description                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`   | `readonly ComboboxOption<Value, Data>[]`                                        |         | The options, in order. Their `value`s must be non-empty and unique.                                                                             |
| `option?`   | `Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxOptionState]>` |         | Renders an option's content in place of its `label`. It renders inside the `role="option"` element, so it must not contain interactive content. |
| `children?` | `never`                                                                         |         | Not available: the data source owns the structure.                                                                                              |

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### ComboboxOptionState

What a `Combobox`'s `option` snippet receives about the option it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

## Examples

### Bound

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let currency = $state<string | undefined>('eur');
</script>

<div class="width">
	<label for="bound-currency">Currency</label>
	<Combobox
		id="bound-currency"
		name="currency"
		placeholder="Choose a currency"
		options={currencies}
		bind:value={currency}
	/>
	<p>value: {currency ?? 'none'}</p>
</div>
```

### Option snippet

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<div class="width">
	<label for="templated-currency">Currency</label>
	<Combobox id="templated-currency" options={currencies} defaultValue="sek">
		{#snippet option(entry, state)}
			<span class="grow">{entry.label}</span>
			<small>{entry.data?.code} · {entry.data?.rate}</small>
			<span aria-hidden="true" class="check">{state.selected ? '✓' : ''}</span>
		{/snippet}
	</Combobox>
</div>
```

### Change callback

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let events = $state<string[]>([]);
</script>

<div class="width">
	<label for="callback-currency">Currency</label>
	<Combobox
		id="callback-currency"
		placeholder="Choose a currency"
		options={currencies}
		onvaluechange={({ value, previousValue, option, source }) =>
			(events = [
				`${source}: ${previousValue ?? 'none'} -> ${value} (${option.data?.code})`,
				...events
			])}
	/>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Required in a form

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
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
	<Combobox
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

### Many options

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const countries = Array.from({ length: 60 }, (_, index) => ({
		value: `country-${index + 1}`,
		label: `Country ${index + 1}`
	}));
</script>

<div class="width">
	<label for="many-countries">Country</label>
	<Combobox
		id="many-countries"
		placeholder="Choose a country"
		options={countries}
		defaultValue="country-42"
	/>
</div>
```

### Disabled

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<div class="width">
	<label for="disabled-currency">Currency</label>
	<Combobox id="disabled-currency" options={currencies} defaultValue="sek" disabled />
</div>
```
