<!--
	Test host: a scrolling list or grid rendered from a virtualizer binding, as a DataView does it.
	A window can be rendered once more after the items changed and before the binding was updated, so
	rows are found by key, and split by the column count their window was made for.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { DataViewLayout } from '../components/data-view/types.js';
	import type {
		DataViewVirtualizer,
		DataViewVirtualizerBinding
	} from '../components/data-view/virtual-types.js';
	import { emptyVirtualWindow } from './window.js';

	type Props = {
		virtualizer: DataViewVirtualizer;
		items: readonly string[];
		layout?: DataViewLayout;
		columns?: number;
		pinned?: string;
		gap?: number;
		heightOf?: (item: string) => number;
	};

	let {
		virtualizer,
		items,
		layout = 'list',
		columns = 1,
		pinned,
		gap = 0,
		heightOf = () => 20
	}: Props = $props();

	let binding = $state.raw<DataViewVirtualizerBinding>();
	let view = $state.raw({ window: emptyVirtualWindow, columns: 1 });

	const target = $derived(virtualizer);
	const boundLayout = $derived(layout);
	const keys = $derived(items.filter((_, index) => index % columns === 0));
	const pinnedIndex = $derived(
		pinned === undefined ? undefined : Math.floor(items.indexOf(pinned) / columns)
	);
	const rendered = $derived(
		view.window.items.flatMap((row, position) => {
			const start = items.indexOf(String(row.key));

			return start < 0
				? []
				: items
						.slice(start, start + view.columns)
						.map((item, column) => ({ item, column, row: row.index, position }));
		})
	);

	$effect.pre(() => binding?.update({ keys, pinnedIndex }));

	function scroller(element: HTMLElement) {
		const bound = target.bind(
			boundLayout,
			untrack(() => ({ keys, pinnedIndex }))
		);
		const detach = bound.root(element);
		const unsubscribe = bound.window.subscribe(
			(window) => (view = { window, columns: untrack(() => columns) })
		);

		binding = bound;

		return () => {
			detach?.();
			unsubscribe();
			bound.destroy();
			binding = undefined;
		};
	}
</script>

{#snippet spacer(size: number)}
	{#if size > 0}
		<div style:height="{size}px" style:flex="none" style:grid-column="1 / -1"></div>
	{/if}
{/snippet}

<div
	data-testid="list"
	style:display={layout === 'grid' ? 'grid' : 'flex'}
	style:flex-direction="column"
	style:grid-template-columns="repeat({columns}, 1fr)"
	style:row-gap="{gap}px"
	style:height="100px"
	style:overflow="auto"
	style:overflow-anchor="none"
	{@attach scroller}
>
	{@render spacer(view.window.before)}
	{#each rendered as { item, column, row, position } (item)}
		{#if column === 0 && position === view.window.betweenAfter + 1 && view.window.between > 0}
			{@render spacer(view.window.between)}
		{/if}
		<div
			data-item={item}
			style:height="{heightOf(item)}px"
			style:flex="none"
			{@attach column === 0 ? binding?.measure(row) : undefined}
		>
			{item}
		</div>
	{/each}
	{@render spacer(view.window.after)}
</div>
