<!--
	@component
	One `role="menuitem"` button of a Menu, rendered from the menu's model rather than its `items`, so
	it can be exported for manual composition later. Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends MenuItem">
	import { untrack, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { MenuItem, MenuItemState, MenuModel } from './types.js';

	let {
		model,
		item,
		content
	}: {
		model: MenuModel<Item>;
		item: Item;
		content?: Snippet<[Item, MenuItemState]>;
	} = $props();

	const disabled = $derived(Boolean(item.disabled));
	// Pointer movement, not entry: keyboard scrolling slides items under a still pointer, which must
	// not pull focus off the item the keys chose.
	const active = $derived(model.isActive(item.value));

	const register: Attachment<HTMLButtonElement> = (node) => {
		const value = untrack(() => item.value);
		if (!value.trim()) throw new Error('A Menu item needs a non-empty value.');

		return model.register(value, node);
	};
</script>

<button
	{@attach register}
	type="button"
	role="menuitem"
	tabindex={active ? 0 : -1}
	aria-disabled={disabled || undefined}
	data-ui-menu-item
	data-variant={item.variant ?? 'default'}
	data-disabled={disabled || undefined}
	data-active={active || undefined}
	onfocus={() => model.activate(item.value)}
	onpointermove={() => {
		if (!active) model.focus(item.value, false);
	}}
	onclick={(event) =>
		model.select(item, event.detail === 0 ? 'keyboard' : 'pointer', event.currentTarget)}
>
	<span data-ui-menu-item-label>
		{#if content}
			{@render content(item, { active, disabled })}
		{:else}
			{item.label}
		{/if}
	</span>
</button>
