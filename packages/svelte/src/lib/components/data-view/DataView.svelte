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

	With `selection`, every item holds a checkbox, and a select-all checkbox sits between the
	layout toggle and the list, outside it, so it is not an item. Select-all selects the items of
	the shown page and is checked, indeterminate or unchecked as all, some or none of them are
	selected; selected items of other pages stay. It is disabled when no item of the page can be
	selected. Shift+click or Shift+Space selects the range from the item toggled last. An item that
	`selectable` rejects has a disabled checkbox named with the reason, and select-all and ranges
	leave it as it is. Selection is by key, so it survives a reorder and a layout change. With a
	`collection`, create it with the `selection` option, which owns the selected keys and
	`onchange`; with plain `items`, use `bind:selected` (a `ReadonlySet` of keys), `selectable` and
	`onselectionchange`. The `item` snippet gets `selected` and `disabled` in its context. A
	checkbox never starts a drag or picks the item up, with the handle and with
	`{ pointer: 'item' }`, and a press anywhere in its part does not start one either. The
	checkboxes belong to no form, so a surrounding form neither submits nor resets them.

	With a `virtualizer`, made by `createVirtualizer` from `@tosic/uikit-svelte/virtual`, a view with
	more loaded items than its `threshold` (200) renders only the items in view. The list has
	`data-virtual` and scrolls, so give it a height; without one it grows to show every item. Space
	the items with `gap`, not with margins. The item that holds focus stays rendered with the items
	next to it, so Tab and Shift+Tab reach every item, and the items of a grid keep their element
	when the number of columns changes. A grid row is as tall as its tallest item. Positions, counts, select-all and
	ranges cover all loaded items. A `reorderable` view renders every item. On the server every item
	is rendered, unless the virtualizer has an `initialRect`: then the first range is.

	The component ships only structural CSS: the grid's tracks are as wide as
	`--ui-data-view-min-item-width` (16rem), and a virtual list scrolls. A theme styles
	`[data-ui-data-view]`, its `toggle`, `list`, `item`, `empty`, `handle`, `select-all` and `select`
	parts (the last two are the elements holding the checkboxes, which are the kit's Checkbox, styled
	by its own parts), and the `data-layout`, `data-status`, `data-reorderable`, `data-selected`,
	`data-unavailable` and `data-virtual` states. The `spacer` parts, with `data-position` (`before`,
	`between` or `after`), stand in for items that are not rendered; leave their size alone. While
	items are reordered it also styles the sortable's `data-ui-sortable-dragging`,
	`data-ui-sortable-target` and `data-ui-sortable-placement`.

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

	@example Only the items in view
	```svelte
	<script>
		import { createVirtualizer } from '@tosic/uikit-svelte/virtual';

		const virtualizer = createVirtualizer({
			estimateSize: (index, layout) => (layout === 'grid' ? 240 : 64)
		});
	</script>

	<DataView
		collection={products}
		{virtualizer}
		listProps={{ 'aria-label': 'Products', style: 'height: 30rem' }}
	>
		{#snippet item(product)}{product.name}{/snippet}
	</DataView>
	```
-->
<script lang="ts" generics="Item">
	import { isBusy, showsEmpty } from '../../collection/status.js';
	import { untrack } from 'svelte';
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import { createItemsCollection } from '../../collection/from-items.svelte.js';
	import PageCheckbox from '../../collection/PageCheckbox.svelte';
	import {
		boundSelection,
		canSelectAny,
		isUnavailable,
		requireSelection,
		selectionLabel
	} from '../../collection/selection-use.js';
	import { ToggleGroup } from '../toggle-group/index.js';
	import './data-view.css';
	import { DataViewReorder } from './data-view-reorder.svelte.js';
	import { DataViewVirtual } from './data-view-virtual.svelte.js';
	import DataViewItem from './DataViewItem.svelte';
	import type {
		DataViewItemContext,
		DataViewLabels,
		DataViewLayout,
		DataViewProps
	} from './types.js';
	import type { DataViewSpacerPosition } from './virtual-types.js';

	const defaultLabels: DataViewLabels = {
		toggle: 'Layout',
		list: 'List',
		grid: 'Grid',
		empty: 'No results',
		reorder: (name) => `Reorder ${name}`,
		selectAll: 'Select all items',
		selectItem: (name) => `Select ${name}`,
		unavailableItem: (name, reason) => `${name} cannot be selected: ${reason}`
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
		virtualizer,
		selection = false,
		selected = $bindable(new Set<CollectionKey>()),
		selectable,
		onselectionchange,
		labels,
		children: _children,
		...rest
	}: DataViewProps<Item> = $props();

	const own = untrack(() =>
		createItemsCollection<Item>({
			items: () => items ?? [],
			key: (entry, index) => key!(entry, index),
			selection: boundSelection({
				selectable: () => selectable,
				selected: () => selected,
				write: (next) => (selected = next),
				onchange: () => onselectionchange
			})
		})
	);
	const model = $derived(collection ?? own);
	const picking = $derived(selection ? requireSelection(model, 'data view') : undefined);
	const result = $derived(model.result);
	const selectAnyItem = $derived(canSelectAny(picking, result.entries));
	const status = $derived(model.status);
	const text = $derived({ ...defaultLabels, ...labels });
	const busy = $derived(isBusy(status));
	const showEmpty = $derived(showsEmpty(result.entries.length, status));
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

	const virtual = new DataViewVirtual({
		virtualizer: () => virtualizer,
		entries: () => result.entries,
		layout: () => layout,
		reorderable: () => reorder.enabled,
		styling: () => [listProps, rest.style, rest.class]
	});

	$effect(() => {
		if (reorder.disabled) reorder.cancel();
	});

	$effect(() => () => reorder.destroy());

	function contextOf(
		entry: { key: CollectionKey; item: Item },
		index: number
	): DataViewItemContext {
		return {
			key: entry.key,
			index,
			count: result.total,
			layout,
			selected: picking?.has(entry.key) ?? false,
			disabled: isUnavailable(picking, entry.item)
		};
	}

	function selectLabelOf(entry: { key: CollectionKey; item: Item }): string {
		return selectionLabel(picking, entry.item, reorder.nameOf(entry.item, entry.key), {
			selectRow: text.selectItem,
			unavailableRow: text.unavailableItem
		});
	}

	function switchLayout(next: DataViewLayout | undefined): void {
		if (next === undefined || next === layout) return;

		const previousLayout = layout;

		layout = next;
		onlayoutchange?.({ layout: next, previousLayout });
	}
</script>

{#snippet spacer(position: DataViewSpacerPosition, size: number)}
	<!-- svelte-ignore a11y_role_supports_aria_props -->
	<div
		role="none"
		aria-hidden="true"
		data-ui-data-view-spacer
		data-position={position}
		style:height="{size}px"
	></div>
{/snippet}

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
	{#if picking}
		<div data-ui-data-view-select-all>
			<PageCheckbox selection={picking} label={text.selectAll} disabled={!selectAnyItem} />
		</div>
	{/if}
	<div
		{...listProps}
		role="list"
		data-ui-data-view-list
		data-layout={layout}
		data-virtual={virtual.active || undefined}
		aria-busy={busy ? 'true' : undefined}
		{@attach reorder.zone}
		{@attach virtual.list}
	>
		{#if placeholder}
			<template data-ui-skeleton-template>{@render placeholder()}</template>
		{/if}
		{#if virtual.spacers.before !== undefined}{@render spacer(
				'before',
				virtual.spacers.before
			)}{/if}
		{#each virtual.indexes as index (result.entries[index].key)}
			{@const entry = result.entries[index]}
			{@const context = contextOf(entry, index)}
			{#if virtual.spacers.betweenBefore === index}
				{@render spacer('between', virtual.spacers.between)}
			{/if}
			<DataViewItem
				item={entry.item}
				{context}
				position={result.from + index}
				size={result.total}
				attributes={itemAttributes?.(entry.item, context)}
				{reorder}
				measure={virtual.measure(index)}
				keyed={virtual.key}
				selection={picking}
				selectLabel={selectLabelOf(entry)}
				content={item}
			/>
		{/each}
		{#if virtual.spacers.after !== undefined}{@render spacer('after', virtual.spacers.after)}{/if}
		{#if showEmpty}
			<div role="listitem" data-ui-data-view-empty>
				{#if empty}{@render empty({ layout })}{:else}{text.empty}{/if}
			</div>
		{/if}
	</div>
</div>
