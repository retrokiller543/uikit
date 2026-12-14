<!--
	@component
	One list or grid of items. Give it a `collection`, or plain `items` with a `key`, an `item`
	snippet that renders the content of one item in either layout, and a `listProps` name. `class`
	and every other attribute go to the root `<div>`; `listProps` go to the `role="list"` element.

	The items are `role="listitem"` elements in both layouts, each with `aria-posinset` and
	`aria-setsize` that count across pages. `layout` (`'list'` or `'grid'`) is bindable, and `toggle`
	adds a ToggleGroup, named by `labels.toggle`, that switches it and calls `onlayoutchange`. The
	list is `aria-busy` while the collection loads or refreshes. When there are no items an empty
	item inside the list shows `labels.empty`, or the `empty` snippet. A `placeholder` snippet with one
	root element is emitted as `<template data-ui-skeleton-template>`; it shows only when the
	`skeleton()` attachment is attached to the list through `listProps`. `itemAttributes`
	adds attributes to an item, but never replaces the view's own. An item keeps its element, and
	so its input state, when the order or the layout changes.

	`reorderable` adds a handle button to every item, named by `labels.reorder` and `itemLabel`.
	Space or Enter on the handle picks the item up, Space or Enter drops it and Escape cancels. In
	the list ArrowUp and ArrowDown move it; in the grid ArrowLeft and ArrowRight do, following the
	reading direction; a drag with the pointer works too, from the handle or, with
	`{ pointer: 'item' }`, from anywhere on the item for a mouse or pen. The move shows at once and
	is passed to `onreorder`; when that throws or rejects the move is undone and `onreordererror`
	is called. It works with plain `items` and with a collection, and is off, the handle staying
	focusable with `aria-disabled`, while the collection is sorted, loading or storing a move.
	`data-reorderable` is set on the root.

	The component ships only structural CSS: the grid's tracks are as wide as
	`--ui-data-view-min-item-width` (16rem). A theme styles `[data-ui-data-view]`, its `toggle`,
	`list`, `item`, `empty` and `handle` parts, and the `data-layout`, `data-status` and
	`data-reorderable` states. While items are reordered it also styles the sortable's
	`data-ui-sortable-dragging`, `data-ui-sortable-target` and `data-ui-sortable-placement`.

	@example A collection as a list or a grid
	```svelte
	<DataView
		collection={products}
		listProps={{ 'aria-label': 'Products' }}
		toggle
		bind:layout
	>
		{#snippet item(product, { layout })}
			<h3>{product.name}</h3>
			{#if layout === 'list'}<p>{product.summary}</p>{/if}
		{/snippet}
	</DataView>
	```

	@example Reordering, stored by the app
	```svelte
	<DataView
		collection={products}
		listProps={{ 'aria-label': 'Products' }}
		reorderable
		itemLabel={(product) => product.name}
		onreorder={({ item, intent }) => save(item.id, intent.toIndex)}
		onreordererror={(error) => toast('Could not save the order')}
	>
		{#snippet item(product)}{product.name}{/snippet}
	</DataView>
	```
-->
<script lang="ts" generics="Item">
	import { untrack } from 'svelte';
	import { createItemsCollection } from '../../collection/from-items.svelte.js';
	import { ToggleGroup } from '../toggle-group/index.js';
	import './data-view.css';
	import { DataViewReorder } from './data-view-reorder.svelte.js';
	import DataViewItem from './DataViewItem.svelte';
	import type {
		DataViewItemContext,
		DataViewLabels,
		DataViewLayout,
		DataViewProps
	} from './types.js';

	const defaultLabels: DataViewLabels = {
		toggle: 'Layout',
		list: 'List',
		grid: 'Grid',
		empty: 'No results',
		reorder: (name) => `Reorder ${name}`
	};

	let {
		collection,
		items,
		key,
		item,
		empty,
		placeholder,
		itemAttributes,
		itemLabel,
		listProps,
		layout = $bindable('list'),
		toggle = false,
		onlayoutchange,
		reorderable,
		onreorder,
		onreordererror,
		labels,
		children: _children,
		...rest
	}: DataViewProps<Item> = $props();

	const own = untrack(() =>
		createItemsCollection<Item>({
			items: () => items ?? [],
			key: (entry, index) => key!(entry, index)
		})
	);
	const model = $derived(collection ?? own);
	const result = $derived(model.result);
	const status = $derived(model.status);
	const text = $derived({ ...defaultLabels, ...labels });
	const busy = $derived(status === 'loading' || status === 'refreshing');
	const showEmpty = $derived(
		result.entries.length === 0 && (status === 'ready' || status === 'refreshing')
	);
	const options = $derived([
		{ value: 'list' as const, label: text.list },
		{ value: 'grid' as const, label: text.grid }
	]);

	const reorder = new DataViewReorder<Item>({
		model: () => model,
		reorderable: () => reorderable,
		layout: () => layout,
		itemLabel: () => itemLabel,
		handleLabel: () => text.reorder,
		onreorder: () => onreorder,
		onreordererror: () => onreordererror
	});

	$effect(() => {
		if (reorder.disabled) reorder.cancel();
	});

	$effect(() => () => reorder.destroy());

	function contextOf(index: number, entryKey: DataViewItemContext['key']): DataViewItemContext {
		return { key: entryKey, index, count: result.total, layout };
	}

	function switchLayout(next: DataViewLayout | undefined): void {
		if (next === undefined || next === layout) return;

		const previousLayout = layout;

		layout = next;
		onlayoutchange?.({ layout: next, previousLayout });
	}
</script>

<div
	{...rest}
	data-ui-data-view
	data-layout={layout}
	data-status={status}
	data-reorderable={reorder.enabled || undefined}
>
	{#if toggle}
		<div data-ui-data-view-toggle>
			<ToggleGroup
				type="single"
				required
				aria-label={text.toggle}
				{options}
				value={layout}
				onvaluechange={(change) => switchLayout(change.value)}
			/>
		</div>
	{/if}
	<div
		{...listProps}
		role="list"
		data-ui-data-view-list
		data-layout={layout}
		aria-busy={busy ? 'true' : undefined}
		{@attach reorder.zone}
	>
		{#if placeholder}
			<template data-ui-skeleton-template>{@render placeholder()}</template>
		{/if}
		{#each result.entries as entry, index (entry.key)}
			{@const context = contextOf(index, entry.key)}
			<DataViewItem
				item={entry.item}
				{context}
				position={result.from + index}
				size={result.total}
				attributes={itemAttributes?.(entry.item, context)}
				{reorder}
				content={item}
			/>
		{/each}
		{#if showEmpty}
			<div role="listitem" data-ui-data-view-empty>
				{#if empty}{@render empty({ layout })}{:else}{text.empty}{/if}
			</div>
		{/if}
	</div>
</div>
