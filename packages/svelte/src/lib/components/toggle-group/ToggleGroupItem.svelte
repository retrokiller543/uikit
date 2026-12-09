<!--
	One button of a ToggleGroup. It reads the group model, never the `options` array, so compound
	children can reuse it later. Not exported.
-->
<script lang="ts" generics="Value extends string, Data">
	import type { Snippet } from 'svelte';
	import type { ToggleGroupItemState, ToggleGroupModel, ToggleGroupOption } from './types.js';

	type Props = {
		option: ToggleGroupOption<Value, Data>;
		group: ToggleGroupModel<Value, Data>;
		content?: Snippet<[ToggleGroupOption<Value, Data>, ToggleGroupItemState]>;
	};

	let { option, group, content }: Props = $props();

	const selected = $derived(group.isSelected(option.value));
	const disabled = $derived(group.disabled || Boolean(option.disabled));
	const state: ToggleGroupItemState = {
		get selected() {
			return selected;
		},
		get disabled() {
			return disabled;
		}
	};

	$effect.pre(() => {
		if (option.value.trim() === '') throw new Error('ToggleGroup option values must be non-empty.');
	});
</script>

<button
	type="button"
	aria-pressed={selected}
	{disabled}
	data-ui-toggle-group-item
	data-state={selected ? 'on' : 'off'}
	data-disabled={disabled || undefined}
	onclick={(event) => group.select(option, event, event.currentTarget)}
>
	{#if content}{@render content(option, state)}{:else}{option.label}{/if}
</button>
