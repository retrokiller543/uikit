<!--
	@component
	One `role="tab"` button of Tabs, rendered from the tabs model rather than `items`, so compound
	children could reuse it later. Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends TabsItem">
	import { untrack, type Snippet } from 'svelte';
	import type { TabsModel } from './tabs-model.svelte.js';
	import type { TabsItem, TabsItemState } from './types.js';

	let {
		model,
		item,
		index,
		content
	}: {
		model: TabsModel<Item>;
		item: Item;
		index: number;
		content?: Snippet<[Item, TabsItemState]>;
	} = $props();

	const selected = $derived(model.selected === item.id);
	const disabled = $derived(Boolean(item.disabled));
</script>

<button
	{@attach (node) =>
		model.register(
			untrack(() => item.id),
			node
		)}
	type="button"
	role="tab"
	id={model.tabId(item.id)}
	aria-selected={selected}
	aria-controls={model.panelId(item.id)}
	tabindex={selected ? 0 : -1}
	{disabled}
	data-ui-tabs-tab
	data-selected={selected || undefined}
	data-disabled={disabled || undefined}
	onpointerdown={() => model.pressed()}
	onfocus={(event) => model.focused(item, event.currentTarget)}
	onclick={(event) =>
		model.select(item, event.detail === 0 ? 'keyboard' : 'pointer', event.currentTarget)}
	onkeydown={(event) => model.keydown(item, event)}
>
	<span data-ui-tabs-tab-label>
		{#if content}
			{@render content(item, model.itemState(item, index))}
		{:else}
			{item.label}
		{/if}
	</span>
</button>
