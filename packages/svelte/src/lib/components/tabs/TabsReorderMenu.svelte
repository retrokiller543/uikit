<!--
	@component
	The reorder menu of Tabs: a floating layer with "Move earlier" and "Move later" for the tab named
	by `reorder.menuFor`. Escape closes it and gives focus back to the tab, a press or focus outside
	closes it where focus is. Rendered once by Tabs, outside the tablist. Internal: not part of the
	public API.
-->
<script lang="ts" generics="Item extends TabsItem">
	import type { Attachment } from 'svelte/attachments';
	import { floatingLayer } from '../../floating/index.js';
	import type { TabsReorderDirection } from './edit-types.js';
	import type { TabsModel } from './tabs-model.svelte.js';
	import type { TabsReorder } from './tabs-reorder.svelte.js';
	import type { TabsItem } from './types.js';

	let { model, reorder, id }: { model: TabsModel<Item>; reorder: TabsReorder<Item>; id: string } =
		$props();

	const item = $derived(model.items.find((candidate) => candidate.id === id));
	const anchor = $derived(model.roving.element(id));
	let layer = $state.raw<HTMLElement>();

	// After the layer, attached before this, has shown the menu.
	const focusFirst: Attachment<HTMLElement> = (element) => {
		queueMicrotask(() => element.querySelector<HTMLElement>('button:not(:disabled)')?.focus());
	};

	/** Hands focus to the tab and closes the menu, which is read from `id` while it is still open. */
	function dismiss(): string {
		const tab = id;

		// Focus leaves the menu first, so closing it does not select the tab through a focus return.
		model.roving.refocus(tab);
		reorder.closeMenu();

		return tab;
	}

	function choose(direction: TabsReorderDirection): void {
		reorder.request(dismiss(), direction, 'menu');
	}

	function keydown(event: KeyboardEvent): void {
		if (event.key !== 'Escape') return;

		event.preventDefault();
		dismiss();
	}

	function focusin(event: FocusEvent): void {
		const target = event.target;

		if (!(target instanceof Node) || layer?.contains(target) || anchor?.contains(target)) return;

		reorder.closeMenu();
	}
</script>

<svelte:document onfocusin={focusin} />

{#if item}
	<div
		role="dialog"
		tabindex="-1"
		popover="auto"
		aria-labelledby={model.tabId(id)}
		data-ui-tabs-reorder-menu
		data-ui-floating-layer
		data-kind="popover"
		bind:this={layer}
		onkeydown={keydown}
		{@attach floatingLayer(() => ({
			anchor,
			placement: 'bottom',
			maxWidth: '12rem',
			onDismiss: () => reorder.closeMenu()
		}))}
		{@attach focusFirst}
	>
		<div data-ui-floating-content>
			<button
				type="button"
				data-ui-tabs-reorder-option
				disabled={!reorder.canReorder(id, 'previous')}
				onclick={() => choose('previous')}
			>
				{item.reorderEarlierLabel ?? 'Move earlier'}
			</button>
			<button
				type="button"
				data-ui-tabs-reorder-option
				disabled={!reorder.canReorder(id, 'next')}
				onclick={() => choose('next')}
			>
				{item.reorderLaterLabel ?? 'Move later'}
			</button>
		</div>
	</div>
{/if}
