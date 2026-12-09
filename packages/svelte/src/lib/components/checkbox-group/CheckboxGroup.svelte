<!--
	@component
	A group of native checkboxes, rendered from `options`, in a `<fieldset>` named by its `legend`.

	Every checkbox shares one `name`, so the browser owns focus, form submission, validation and
	reset; each checked option submits its `value`. `required` asks for at least one. Use `value`
	with `bind:value` for observed selection, or `defaultValue` for a group that keeps its own; the
	two are mutually exclusive. The optional `option` snippet replaces the content of an option's
	label. It never touches the input, its name, value, ids or `aria-describedby`. A native form
	reset restores the initial selection.

	The consumer's `class` and every other attribute go to the root `<fieldset>`.

	The component ships no CSS. A theme styles `[data-ui-checkbox-group]`, its parts and the
	`data-state` (`checked` or `unchecked`) and `data-disabled` of each option.

	@example
	```svelte
	<CheckboxGroup legend="Notify me by" name="channels" {options} bind:value />
	```
-->
<script lang="ts" generics="Option extends CheckboxGroupOption">
	import type { Attachment } from 'svelte/attachments';
	import CheckboxGroupItem from './CheckboxGroupItem.svelte';
	import type { CheckboxGroupModel, CheckboxGroupOption, CheckboxGroupProps } from './types.js';

	const uid = $props.id();

	let {
		legend,
		options,
		option,
		name = `ui-checkbox-group-${uid}`,
		form,
		required = false,
		disabled = false,
		defaultValue,
		value = $bindable(defaultValue ?? []),
		onvaluechange,
		class: className,
		...fieldsetProps
	}: CheckboxGroupProps<Option> = $props();

	const group: CheckboxGroupModel = {
		get name() {
			return name;
		},
		get form() {
			return form;
		},
		get required() {
			return required && value.length === 0;
		},
		get disabled() {
			return disabled;
		},
		isSelected: (optionValue) => value.includes(optionValue),
		select(optionValue, checked, event) {
			const others = value.filter((candidate) => candidate !== optionValue);
			value = checked ? [...others, optionValue] : others;
			onvaluechange?.(value, event);
		}
	};

	// A native form reset fires no change event, so re-read the checkboxes once the browser has
	// restored them. Resolving `element.form` per event follows a changed `form` attribute.
	const syncReset: Attachment<HTMLFieldSetElement> = (element) => {
		const reset = (event: Event) => {
			if (event.target !== element.form) return;
			setTimeout(() => {
				value = Array.from(
					element.querySelectorAll<HTMLInputElement>('[data-ui-checkbox-group-input]:checked'),
					(input) => input.value
				);
			});
		};

		document.addEventListener('reset', reset);

		return () => document.removeEventListener('reset', reset);
	};
</script>

<fieldset
	{...fieldsetProps}
	{form}
	{disabled}
	class={className}
	data-ui-checkbox-group
	data-disabled={disabled || undefined}
	{@attach syncReset}
>
	<legend data-ui-checkbox-group-legend>
		{#if typeof legend === 'string'}{legend}{:else}{@render legend()}{/if}
	</legend>
	<div data-ui-checkbox-group-options>
		{#each options as item (item.value)}
			<CheckboxGroupItem {group} option={item} content={option} />
		{/each}
	</div>
</fieldset>
