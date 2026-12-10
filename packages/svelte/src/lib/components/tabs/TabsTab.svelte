<!--
	@component
	One `role="tab"` button of Tabs, rendered from the tabs model rather than `items`, so compound
	children could reuse it later. Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends TabsItem">
	import { untrack, type Snippet } from 'svelte';
	import type { TabsClose } from './tabs-close.svelte.js';
	import type { TabsModel } from './tabs-model.svelte.js';
	import type { TabsReorder } from './tabs-reorder.svelte.js';
	import type { TabsItem, TabsItemState } from './types.js';

	let {
		model,
		close,
		reorder,
		item,
		index,
		content
	}: {
		model: TabsModel<Item>;
		close: TabsClose<Item>;
		reorder: TabsReorder<Item>;
		item: Item;
		index: number;
		content?: Snippet<[Item, TabsItemState]>;
	} = $props();

	const selected = $derived(model.selected === item.id);
	const disabled = $derived(Boolean(item.disabled));
	const shortcuts = $derived(
		[...(item.closable ? ['Delete'] : []), ...reorder.shortcuts].join(' ') || undefined
	);

	/** Whether the event came from the close target or the grip, which are not part of the tab's own press. */
	const onControl = (event: Event) =>
		event.target instanceof Element &&
		event.target.closest('[data-ui-tabs-close], [data-ui-tabs-reorder]') !== null;

	function pointerdown(event: PointerEvent): void {
		// The tab does not take focus, or selection, from a press on its controls.
		if (onControl(event)) event.preventDefault();
		else model.pressed();
	}

	function click(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		const target = event.target instanceof Element ? event.target : undefined;
		const tab = event.currentTarget;

		if (target?.closest('[data-ui-tabs-close]')) return close.request(item, 'pointer', tab);
		if (target?.closest('[data-ui-tabs-reorder]')) return reorder.toggleMenu(item.id);

		if (reorder.pointer === 'tab') tab.focus({ preventScroll: true });
		model.select(item, event.detail === 0 ? 'keyboard' : 'pointer', tab);
	}

	function keydown(event: KeyboardEvent & { currentTarget: HTMLButtonElement }): void {
		const tab = event.currentTarget;

		if (event.key === 'Delete' && item.closable) {
			event.preventDefault();
			close.request(item, 'keyboard', tab);
		} else if (event.key === 'F10' && event.shiftKey && reorder.pointer === 'handle') {
			event.preventDefault();
			reorder.openMenu(item.id);
		} else if (event.altKey && event.shiftKey && reorder.enabled) {
			const direction = model.direction(event, tab, true);

			if (direction !== 'previous' && direction !== 'next') return;
			event.preventDefault();
			reorder.request(item.id, direction, 'keyboard');
		} else {
			model.keydown(item, event);
		}
	}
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
	aria-keyshortcuts={shortcuts}
	tabindex={selected ? 0 : -1}
	{disabled}
	data-ui-tabs-tab
	data-selected={selected || undefined}
	data-disabled={disabled || undefined}
	data-closable={item.closable || undefined}
	data-reorderable={reorder.pointer === 'handle' || undefined}
	onpointerdown={pointerdown}
	onfocus={(event) => model.focused(item, event.currentTarget)}
	onclick={click}
	onkeydown={keydown}
	{@attach reorder.tab(item.id)}
>
	<span data-ui-tabs-tab-label>
		{#if content}
			{@render content(item, model.itemState(item, index))}
		{:else}
			{item.label}
		{/if}
	</span>
	{#if reorder.pointer === 'handle'}
		<span
			aria-hidden="true"
			title={item.reorderLabel ?? `Reorder ${item.label}`}
			data-ui-tabs-reorder
			{@attach reorder.grip(item.id)}
		>
			<svg viewBox="0 0 16 16" fill="currentColor">
				<circle cx="5" cy="4" r="1" />
				<circle cx="11" cy="4" r="1" />
				<circle cx="5" cy="8" r="1" />
				<circle cx="11" cy="8" r="1" />
				<circle cx="5" cy="12" r="1" />
				<circle cx="11" cy="12" r="1" />
			</svg>
		</span>
	{/if}
	{#if item.closable}
		<span aria-hidden="true" title={item.closeLabel ?? `Close ${item.label}`} data-ui-tabs-close>
			<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75">
				<path d="m4.5 4.5 7 7m0-7-7 7" stroke-linecap="round" />
			</svg>
		</span>
	{/if}
</button>
