<!--
	@component
	The `role="menu"` element of a Menu: its entries, and the keys that move through them. It is the
	floating layer itself, rendered in place after the trigger. Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends MenuItem">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';
	import { isGroup, isSeparator, type MenuController } from './menu-model.svelte.js';
	import './menu.css';
	import MenuOption from './MenuOption.svelte';
	import type { MenuEntry, MenuItem, MenuItemState } from './types.js';

	let {
		controller,
		entries,
		content,
		id,
		labelledby,
		layer,
		onrequestclose,
		onkeydown,
		...rest
	}: Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'id' | 'onrequestclose'> & {
		controller: MenuController<Item>;
		entries: readonly MenuEntry<Item>[];
		content?: Snippet<[Item, MenuItemState]>;
		id: string;
		labelledby: string | undefined;
		layer: Attachment<HTMLElement>;
		onrequestclose: () => void;
	} = $props();

	function handleKeyDown(event: KeyboardEvent & { currentTarget: HTMLDivElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		const { key } = event;

		// Escape is the popover's own: the browser closes the topmost layer and reports it.
		if (key === 'Tab') {
			onrequestclose();
		} else if (key === 'ArrowDown' || key === 'ArrowUp') {
			event.preventDefault();
			controller.focusRelative(key === 'ArrowDown' ? 'next' : 'previous');
		} else if (key === 'Home' || key === 'End') {
			event.preventDefault();
			controller.focusBoundary(key === 'Home' ? 'first' : 'last');
		} else if (
			key.length === 1 &&
			key !== ' ' &&
			!event.altKey &&
			!event.ctrlKey &&
			!event.metaKey
		) {
			controller.typeahead(key);
		}
	}

	// A press on a group label or the padding must not pull focus off the active item.
	function handleMouseDown(event: MouseEvent): void {
		if (!(event.target as Element).closest('[role="menuitem"]')) event.preventDefault();
	}
</script>

<div
	aria-labelledby={labelledby}
	{...rest}
	{id}
	role="menu"
	data-ui-menu
	data-ui-floating-layer
	data-kind="menu"
	popover="auto"
	{@attach layer}
	onkeydown={handleKeyDown}
	onmousedown={handleMouseDown}
>
	{#each entries as entry, index (isSeparator(entry) ? `separator:${index}` : isGroup(entry) ? `group:${index}` : `item:${entry.value}`)}
		{#if isSeparator(entry)}
			<div role="separator" data-ui-menu-separator></div>
		{:else if isGroup(entry)}
			<div role="group" aria-labelledby="{id}-group-{index}" data-ui-menu-group>
				<span id="{id}-group-{index}" aria-hidden="true" data-ui-menu-group-label>
					{entry.label}
				</span>
				{#each entry.items as groupItem (groupItem.value)}
					<MenuOption model={controller} item={groupItem} {content} />
				{/each}
			</div>
		{:else}
			<MenuOption model={controller} item={entry} {content} />
		{/if}
	{/each}
</div>
