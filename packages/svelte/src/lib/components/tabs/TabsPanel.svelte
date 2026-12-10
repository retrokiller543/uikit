<!--
	@component
	One `role="tabpanel"` of Tabs, mounted as `mount` says and hidden unless its tab is selected.
	Rendered from the tabs model rather than `items`. Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends TabsItem">
	import type { Snippet } from 'svelte';
	import type { TabsModel } from './tabs-model.svelte.js';
	import type { TabsItem, TabsItemState, TabsPanelMount } from './types.js';

	let {
		model,
		item,
		index,
		mount,
		content
	}: {
		model: TabsModel<Item>;
		item: Item;
		index: number;
		mount: TabsPanelMount;
		content: Snippet<[Item, TabsItemState]>;
	} = $props();

	const selected = $derived(model.selected === item.id);
</script>

{#if model.isMounted(item.id, mount)}
	<div
		role="tabpanel"
		id={model.panelId(item.id)}
		aria-labelledby={model.tabId(item.id)}
		tabindex="0"
		hidden={!selected}
		data-ui-tabs-panel
		data-selected={selected || undefined}
	>
		{@render content(item, model.itemState(item, index))}
	</div>
{/if}
