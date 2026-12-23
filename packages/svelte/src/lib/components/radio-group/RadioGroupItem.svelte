<!--
	@component
	One native radio of a RadioGroup, rendered from the group's model rather than its options, so it
	can be exported for manual composition later. Internal: not part of the public API.
-->
<script lang="ts" generics="Option extends RadioGroupOption">
	import { untrack, type Snippet } from 'svelte';
	import { validateOptionValue } from '@tosic/uikit-core/markup';
	import type {
		RadioGroupChangeEvent,
		RadioGroupModel,
		RadioGroupOption,
		RadioGroupOptionState
	} from './types.js';

	const uid = $props.id();
	const inputId = `ui-radio-group-${uid}-input`;
	const descriptionId = `ui-radio-group-${uid}-description`;

	let {
		group,
		option,
		content
	}: {
		group: RadioGroupModel;
		option: Option;
		content?: Snippet<[Option, RadioGroupOptionState]>;
	} = $props();

	const selected = $derived.by(() => {
		validateOptionValue(option.value, 'RadioGroup');

		return group.isSelected(option.value);
	});
	const disabled = $derived(group.disabled || Boolean(option.disabled));
	const initiallySelected = untrack(() => selected);
</script>

<div
	data-ui-radio-group-option
	data-state={selected ? 'checked' : 'unchecked'}
	data-disabled={disabled || undefined}
>
	<input
		id={inputId}
		type="radio"
		name={group.name}
		value={option.value}
		form={group.form}
		required={group.required}
		{disabled}
		checked={selected}
		defaultChecked={initiallySelected}
		aria-describedby={option.description ? descriptionId : undefined}
		data-ui-radio-group-input
		onchange={(event) => group.select(option.value, event)}
	/>
	<label for={inputId} data-ui-radio-group-label>
		{#if content}
			{@render content(option, { selected, disabled })}
		{:else}
			{option.label}
		{/if}
	</label>
	{#if option.description}
		<span id={descriptionId} data-ui-radio-group-description>{option.description}</span>
	{/if}
</div>
