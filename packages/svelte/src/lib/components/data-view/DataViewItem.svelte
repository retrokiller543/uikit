<!-- @component Internal: one item of a DataView, a `role="listitem"` keyed by the entry key. -->
<script lang="ts" generics="Item">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { DataViewItemContext } from './types.js';

	type Props = {
		item: Item;
		context: DataViewItemContext;
		position: number;
		size: number;
		attributes: HTMLAttributes<HTMLDivElement> | undefined;
		content: Snippet<[item: Item, context: DataViewItemContext]>;
	};

	let { item, context, position, size, attributes, content }: Props = $props();
</script>

<div
	{...attributes}
	role="listitem"
	data-ui-data-view-item
	data-key={context.key}
	aria-posinset={position}
	aria-setsize={size}
>
	{@render content(item, context)}
</div>
