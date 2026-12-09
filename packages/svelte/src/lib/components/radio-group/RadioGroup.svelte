<!--
	@component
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

	@example
	```svelte
	<RadioGroup legend="Currency" name="currency" {options} bind:value required />
	```
-->
<script lang="ts" generics="Option extends RadioGroupOption">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import RadioGroupItem from './RadioGroupItem.svelte';
	import type { RadioGroupModel, RadioGroupOption, RadioGroupProps } from './types.js';

	const uid = $props.id();

	let {
		legend,
		options,
		option,
		name = `ui-radio-group-${uid}`,
		form,
		required = false,
		disabled = false,
		defaultValue,
		value = $bindable(),
		onvaluechange,
		class: className,
		...fieldsetProps
	}: RadioGroupProps<Option> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is selected.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue;

	const group: RadioGroupModel = {
		get name() {
			return name;
		},
		get form() {
			return form;
		},
		get required() {
			return required;
		},
		get disabled() {
			return disabled;
		},
		isSelected: (optionValue) => value === optionValue,
		select(optionValue, event) {
			value = optionValue;
			onvaluechange?.(optionValue, event);
		}
	};

	// A native form reset fires no change event, so re-read the radios once the browser has
	// restored them. Resolving `element.form` per event follows a changed `form` attribute.
	const syncReset: Attachment<HTMLFieldSetElement> = (element) => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const reset = (event: Event) => {
			if (event.target !== element.form) return;
			clearTimeout(timer);
			timer = setTimeout(() => {
				value = element.querySelector<HTMLInputElement>(
					'[data-ui-radio-group-input]:checked'
				)?.value;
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
	data-ui-radio-group
	data-disabled={disabled || undefined}
	{@attach syncReset}
>
	<legend data-ui-radio-group-legend>
		{#if typeof legend === 'string'}{legend}{:else}{@render legend()}{/if}
	</legend>
	<div data-ui-radio-group-options>
		{#each options as item (item.value)}
			<RadioGroupItem {group} option={item} content={option} />
		{/each}
	</div>
</fieldset>
