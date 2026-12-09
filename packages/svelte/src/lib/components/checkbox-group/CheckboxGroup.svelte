<!--
	@component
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

	@example
	```svelte
	<CheckboxGroup legend="Notify me by" name="channels" {options} bind:value />
	```
-->
<script lang="ts" generics="Option extends CheckboxGroupOption">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import CheckboxGroupItem from './CheckboxGroupItem.svelte';
	import type { CheckboxGroupModel, CheckboxGroupOption, CheckboxGroupProps } from './types.js';

	let {
		legend,
		options,
		option,
		name,
		form,
		required = false,
		disabled = false,
		defaultValue,
		value = $bindable(),
		onvaluechange,
		class: className,
		...fieldsetProps
	}: CheckboxGroupProps<Option> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is checked.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue;

	const selected = $derived(value ?? []);

	const group: CheckboxGroupModel = {
		get name() {
			return name;
		},
		get form() {
			return form;
		},
		get required() {
			return required && !options.some((item) => selected.includes(item.value));
		},
		get disabled() {
			return disabled;
		},
		isSelected: (optionValue) => selected.includes(optionValue),
		select(optionValue, checked, event) {
			const others = selected.filter((candidate) => candidate !== optionValue);
			value = checked ? [...others, optionValue] : others;
			onvaluechange?.(value, event);
		}
	};

	// A native form reset fires no change event, so re-read the checkboxes once the browser has
	// restored them. Resolving `element.form` per event follows a changed `form` attribute.
	const syncReset: Attachment<HTMLFieldSetElement> = (element) => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const reset = (event: Event) => {
			if (event.target !== element.form) return;
			clearTimeout(timer);
			timer = setTimeout(() => {
				value = Array.from(
					element.querySelectorAll<HTMLInputElement>('[data-ui-checkbox-group-input]:checked'),
					(input) => input.value
				);
			});
		};

		document.addEventListener('reset', reset);

		return () => {
			document.removeEventListener('reset', reset);
			clearTimeout(timer);
		};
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
