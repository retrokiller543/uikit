<!-- @component Internal: one item of a DataView, a `role="listitem"` keyed by the entry key. -->
<script lang="ts" generics="Item">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { DataViewReorder } from './data-view-reorder.svelte.js';
	import type { DataViewItemContext } from './types.js';

	type Props = {
		item: Item;
		context: DataViewItemContext;
		position: number;
		size: number;
		attributes: HTMLAttributes<HTMLDivElement> | undefined;
		reorder: DataViewReorder<Item>;
		content: Snippet<[item: Item, context: DataViewItemContext]>;
	};

	let { item, context, position, size, attributes, reorder, content }: Props = $props();

	const key = $derived(context.key);
</script>

<div
	{...attributes}
	role="listitem"
	data-ui-data-view-item
	data-key={context.key}
	aria-posinset={position}
	aria-setsize={size}
	{@attach reorder.item(key)}
>
	{#if reorder.enabled}
		<button
			type="button"
			aria-label={reorder.handleLabel(item, context.key)}
			aria-disabled={reorder.disabled ? 'true' : undefined}
			data-ui-data-view-handle
			{@attach reorder.handle(key)}
		>
			<svg aria-hidden="true" viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor">
				<circle cx="5" cy="4" r="1" />
				<circle cx="11" cy="4" r="1" />
				<circle cx="5" cy="8" r="1" />
				<circle cx="11" cy="8" r="1" />
				<circle cx="5" cy="12" r="1" />
				<circle cx="11" cy="12" r="1" />
			</svg>
		</button>
	{/if}
	{@render content(item, context)}
</div>
