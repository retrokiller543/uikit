<!--
	@component
	The `role="listbox"` popover of a Combobox, placed by the floating layer right after the field,
	and its options, rendered from the listbox model rather than from the data prop. Focus stays on
	the combobox, so a press never moves it here. Internal: not part of the public API.
-->
<script lang="ts" generics="Option extends ComboboxOption">
	import type { Snippet } from 'svelte';
	import { floatingLayer } from '../../floating/index.js';
	import type { ComboboxCore } from './core.svelte.js';
	import type { ComboboxOption, ComboboxOptionState } from './types.js';

	let {
		core,
		content,
		multiselectable = false,
		labelledby,
		label,
		onselect
	}: {
		core: ComboboxCore<Option>;
		content?: Snippet<[Option, ComboboxOptionState]>;
		/** Whether several options can be selected. */
		multiselectable?: boolean;
		/** The field's `aria-labelledby`, which names the listbox too. */
		labelledby: string | undefined | null;
		/** The field's `aria-label`, which names the listbox too. */
		label: string | undefined | null;
		onselect: (option: Option) => void;
	} = $props();

	const model = $derived(core.listbox);
</script>

<!-- Pressing an option or the scrollbar must not take focus from the combobox. -->
<!-- svelte-ignore a11y_no_static_element_interactions, a11y_interactive_supports_focus -->
<div
	id={model.id}
	role="listbox"
	popover="manual"
	aria-multiselectable={multiselectable || undefined}
	aria-labelledby={labelledby ?? undefined}
	aria-label={labelledby ? undefined : (label ?? core.label)}
	data-ui-floating-layer
	data-kind="listbox"
	data-ui-combobox-listbox
	onmousedown={(event) => event.preventDefault()}
	{@attach core.capturePopup}
	{@attach floatingLayer(() => ({
		anchor: core.trigger,
		open: core.expanded,
		mode: 'manual',
		placement: 'bottom',
		matchAnchorWidth: true
	}))}
>
	{#if core.expanded}
		{#each model.options as option (option.value)}
			{@const state = model.state(option)}
			<!-- Options are reached through the combobox's aria-activedescendant, which owns the keys. -->
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
			<div
				id={model.optionId(option)}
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
	{/if}
</div>
