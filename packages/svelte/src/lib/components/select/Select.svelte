<!--
	@component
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

	@example
	```svelte
	<Select name="currency" placeholder="Choose a currency" {options} bind:value required />
	```
-->
<script lang="ts" generics="Value extends string = string">
	import { untrack } from 'svelte';
	import { onFormReset } from '../../utils/form-reset.js';
	import type { SelectChangeEvent, SelectProps } from './types.js';

	let {
		options,
		placeholder,
		defaultValue,
		value = $bindable(),
		required,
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

	// Without a placeholder the browser picks the first enabled option; bind that choice too.
	function syncOnMount(select: HTMLSelectElement): void {
		if (untrack(() => value) === undefined) read(select);
	}

	function handleChange(event: SelectChangeEvent): void {
		read(event.currentTarget);
		onchange?.(event);
	}
</script>

<select
	{...rest}
	{required}
	value={placeholder === undefined ? value : (value ?? '')}
	defaultValue={placeholder === undefined ? resetValue : (resetValue ?? '')}
	data-ui-select
	data-placeholder={(placeholder !== undefined && value === undefined) || undefined}
	onchange={handleChange}
	{@attach syncOnMount}
	{@attach onFormReset(read)}
>
	{#if placeholder !== undefined}
		<option value="" disabled={required} data-ui-select-placeholder>{placeholder}</option>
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
