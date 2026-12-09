<!--
	@component
	The selected values of a `multiple` Combobox, a list rendered before the field, each with a
	remove button when it is removable. Removing a value moves focus to the next remove button, or
	to the field after the last. Internal: not part of the public API.
-->
<script lang="ts" generics="Option extends ComboboxOption">
	import { tick, type Snippet } from 'svelte';
	import type { ComboboxCore } from './core.svelte.js';
	import type { MultipleSelection } from './multiple.svelte.js';
	import type { ComboboxOption, ComboboxSelectedState } from './types.js';

	let {
		core,
		selection,
		content,
		removeLabel = (option) => `Remove ${option.label}`
	}: {
		core: ComboboxCore<Option>;
		selection: MultipleSelection<Option>;
		content?: Snippet<[Option, ComboboxSelectedState]>;
		removeLabel?: (option: Option) => string;
	} = $props();

	function remove(
		event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement },
		option: Option
	): void {
		const list = event.currentTarget.closest('[data-ui-combobox-selected]');
		const buttons = () => [
			...(list?.querySelectorAll<HTMLButtonElement>('[data-ui-combobox-remove]') ?? [])
		];
		const index = buttons().indexOf(event.currentTarget);

		// A click from Enter or Space has no pointer detail.
		selection.remove(option, event.detail === 0 ? 'keyboard' : 'pointer');
		void tick().then(() => {
			const next = list?.isConnected ? buttons() : [];

			(next[Math.min(index, next.length - 1)] ?? core.trigger)?.focus();
		});
	}
</script>

{#if selection.selected.length > 0}
	<ul data-ui-combobox-selected>
		{#each selection.selected as option (option.value)}
			{@const removable = selection.removable(option)}
			<li data-ui-combobox-tag data-disabled={option.disabled || undefined}>
				{#if content}
					{@render content(option, { removable, disabled: Boolean(option.disabled) })}
				{:else}
					{option.label}
				{/if}
				{#if removable}
					<button
						type="button"
						aria-label={removeLabel(option)}
						data-ui-combobox-remove
						onclick={(event) => remove(event, option)}
					>
						<span aria-hidden="true">×</span>
					</button>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
