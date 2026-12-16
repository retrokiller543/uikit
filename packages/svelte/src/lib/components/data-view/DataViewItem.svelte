<!-- @component Internal: one item of a DataView, a `role="listitem"` keyed by the entry key. -->
<script lang="ts" generics="Item">
	import GripIcon from '../../utils/GripIcon.svelte';
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';
	import RowCheckbox from '../../collection/RowCheckbox.svelte';
	import type { CollectionSelection } from '../../collection/types.js';
	import type { DataViewReorder } from './data-view-reorder.svelte.js';
	import type { DataViewItemContext } from './types.js';

	type Props = {
		item: Item;
		context: DataViewItemContext;
		position: number;
		size: number;
		attributes: HTMLAttributes<HTMLDivElement> | undefined;
		reorder: DataViewReorder<Item>;
		/** Measures the item's row, while the view is virtual. */
		measure: Attachment<HTMLElement> | undefined;
		/** Records the item's key on its element. */
		keyed: (key: CollectionKey) => Attachment<HTMLElement>;
		/** The selection to show a checkbox for, when the view has one. */
		selection: CollectionSelection<Item> | undefined;
		/** The accessible name of the item's checkbox. */
		selectLabel: string;
		content: Snippet<[item: Item, context: DataViewItemContext]>;
	};

	let {
		item,
		context,
		position,
		size,
		attributes,
		reorder,
		measure,
		keyed,
		selection,
		selectLabel,
		content
	}: Props = $props();

	const key = $derived(context.key);
</script>

<div
	{...attributes}
	role="listitem"
	data-ui-data-view-item
	data-key={context.key}
	data-selected={context.selected || undefined}
	data-unavailable={context.disabled || undefined}
	aria-posinset={position}
	aria-setsize={size}
	{@attach reorder.item(key)}
	{@attach measure}
	{@attach keyed(key)}
>
	{#if reorder.enabled}
		<button
			type="button"
			aria-label={reorder.handleLabel(item, context.key)}
			aria-disabled={reorder.disabled ? 'true' : undefined}
			data-ui-data-view-handle
			{@attach reorder.handle(key)}
		>
			<GripIcon />
		</button>
	{/if}
	{#if selection}
		<div data-ui-data-view-select>
			<RowCheckbox {selection} itemKey={key} label={selectLabel} disabled={context.disabled} />
		</div>
	{/if}
	{@render content(item, context)}
</div>
