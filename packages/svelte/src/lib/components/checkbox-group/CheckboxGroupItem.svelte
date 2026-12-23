<!--
	@component
	One native checkbox of a CheckboxGroup, rendered from the group's model rather than its options, so it
	can be exported for manual composition later. Internal: not part of the public API.
-->
<script lang="ts" generics="Option extends CheckboxGroupOption">
	import { untrack, type Snippet } from 'svelte';
	import { validateOptionValue } from '@tosic/uikit-core/markup';
	import type {
		CheckboxGroupChangeEvent,
		CheckboxGroupModel,
		CheckboxGroupOption,
		CheckboxGroupOptionState
	} from './types.js';

	const uid = $props.id();
	const inputId = `ui-checkbox-group-${uid}-input`;
	const descriptionId = `ui-checkbox-group-${uid}-description`;

	let {
		group,
		option,
		content
	}: {
		group: CheckboxGroupModel;
		option: Option;
		content?: Snippet<[Option, CheckboxGroupOptionState]>;
	} = $props();

	const selected = $derived.by(() => {
		validateOptionValue(option.value, 'CheckboxGroup');

		return group.isSelected(option.value);
	});
	const disabled = $derived(group.disabled || Boolean(option.disabled));
	const initiallySelected = untrack(() => selected);
</script>

<div
	data-ui-checkbox-group-option
	data-state={selected ? 'checked' : 'unchecked'}
	data-disabled={disabled || undefined}
>
	<input
		id={inputId}
		type="checkbox"
		name={group.name}
		value={option.value}
		form={group.form}
		required={group.required}
		{disabled}
		checked={selected}
		defaultChecked={initiallySelected}
		aria-describedby={option.description ? descriptionId : undefined}
		data-ui-checkbox-group-input
		onchange={(event) => group.select(option.value, event.currentTarget.checked, event)}
	/>
	<label for={inputId} data-ui-checkbox-group-label>
		{#if content}
			{@render content(option, { selected, disabled })}
		{:else}
			{option.label}
		{/if}
	</label>
	{#if option.description}
		<span id={descriptionId} data-ui-checkbox-group-description>{option.description}</span>
	{/if}
</div>
