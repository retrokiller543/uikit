<!--
	@component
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

	@example
	```svelte
	<Select name="currency" placeholder="Choose a currency" {options} bind:value required />
	```
-->
<script lang="ts" generics="Value extends string = string">
	import { untrack } from 'svelte';
	import { onFormReset } from '../../utils/form-reset.js';
	import type { SelectProps } from './types.js';

	let {
		options,
		placeholder,
		defaultValue,
		value = $bindable(),
		onchange,
		...rest
	}: SelectProps<Value> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is selected.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue;
	const resetValue = untrack(() => value);

	// The empty value is the placeholder's, or no option at all.
	function read(select: HTMLSelectElement): void {
		value = (select.value || undefined) as typeof value;
	}

	function handleChange(event: Event & { currentTarget: EventTarget & HTMLSelectElement }): void {
		read(event.currentTarget);
		onchange?.(event);
	}
</script>

<select
	{...rest}
	value={value ?? ''}
	defaultValue={resetValue ?? ''}
	data-ui-select
	data-placeholder={(placeholder !== undefined && value === undefined) || undefined}
	onchange={handleChange}
	{@attach onFormReset(read)}
>
	{#if placeholder !== undefined}
		<option value="" disabled data-ui-select-placeholder>{placeholder}</option>
	{/if}
	{#each options as entry}
		{#if 'options' in entry}
			<optgroup label={entry.label} disabled={entry.disabled}>
				{#each entry.options as item}
					<option value={item.value} disabled={item.disabled}>{item.label}</option>
				{/each}
			</optgroup>
		{:else}
			<option value={entry.value} disabled={entry.disabled}>{entry.label}</option>
		{/if}
	{/each}
</select>
