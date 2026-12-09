<!--
	@component
	The options of a Combobox, rendered inside its `role="listbox"` popover from the listbox
	model rather than from the data prop. Focus stays on the combobox, so a press never moves it
	here. Internal: not part of the public API.
-->
<script lang="ts" generics="Value extends string, Data">
	import type { Snippet } from 'svelte';
	import type { ListboxModel } from './listbox.svelte.js';
	import type { ComboboxOption, ComboboxOptionState } from './types.js';

	let {
		model,
		content,
		onselect
	}: {
		model: ListboxModel<ComboboxOption<Value, Data>>;
		content?: Snippet<[ComboboxOption<Value, Data>, ComboboxOptionState]>;
		onselect: (option: ComboboxOption<Value, Data>) => void;
	} = $props();
</script>

{#each model.options as option, index (option.value)}
	{@const state = model.state(option)}
	<!-- Options are reached through the combobox's aria-activedescendant, which owns the keys. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
	<div
		id={model.optionId(index)}
		role="option"
		aria-selected={state.selected}
		aria-disabled={state.disabled || undefined}
		data-ui-combobox-option
		data-active={state.active || undefined}
		data-selected={state.selected || undefined}
		data-disabled={state.disabled || undefined}
		onpointermove={() => model.activate(option.value)}
		onclick={() => onselect(option)}
	>
		{#if content}
			{@render content(option, state)}
		{:else}
			{option.label}
		{/if}
	</div>
{/each}
