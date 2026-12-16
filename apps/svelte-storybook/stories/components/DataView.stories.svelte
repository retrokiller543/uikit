<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Button } from '@tosic/uikit-svelte/button';
	import {
		createCollection,
		localSource,
		type CollectionKey
	} from '@tosic/uikit-svelte/collection';
	import {
		DataView,
		type DataViewLayout,
		type DataViewReorderEvent
	} from '@tosic/uikit-svelte/data-view';
	import { createVirtualizer } from '@tosic/uikit-svelte/virtual';

	const { Story } = defineMeta({
		title: 'Components/DataView',
		component: DataView,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	import { skeleton } from '@tosic/uikit-svelte/attachments';
	import { createAttachmentKey } from 'svelte/attachments';

	type Product = { id: number; name: string; summary: string };

	const catalog: Product[] = [
		{ id: 1, name: 'Desk lamp', summary: 'Warm light with a weighted base.' },
		{ id: 2, name: 'Notebook', summary: 'Dotted pages that lie flat.' },
		{ id: 3, name: 'Kettle', summary: 'Boils a litre in three minutes.' },
		{ id: 4, name: 'Backpack', summary: 'Twenty litres, waterproof zips.' },
		{ id: 5, name: 'Headphones', summary: 'Closed back, thirty hours of battery.' },
		{ id: 6, name: 'Planter', summary: 'Glazed clay with a drainage hole.' }
	];
	const key = (product: Product) => product.id;
	const notes = [
		'Short.',
		'A little longer, to take two lines in a narrow view.',
		'A long note that keeps going so that this item is taller than most of the others around it.',
		'Another short one.'
	];
	const many: Product[] = Array.from({ length: 2000 }, (_, index) => ({
		id: index + 1,
		name: `Product ${index + 1}`,
		summary: notes[index % notes.length]
	}));
	const listVirtualizer = createVirtualizer({ estimateSize: () => 96 });
	const gridVirtualizer = createVirtualizer({ estimateSize: () => 96 });
	const switchVirtualizer = createVirtualizer({
		estimateSize: (index, layout) => (layout === 'grid' ? 96 : 112)
	});
	const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	let layout = $state<DataViewLayout>('list');
	let virtualLayout = $state<DataViewLayout>('list');
	let changes = $state('no switch yet');
	let failing = $state(false);
	let message = $state('');
	let chosen = $state<ReadonlySet<CollectionKey>>(new Set());
	let ordered = $state<ReadonlySet<CollectionKey>>(new Set());
	let virtualChosen = $state<ReadonlySet<CollectionKey>>(new Set());
	let selectionOrder = $state(catalog);
	let listOrder = $state(catalog);
	let gridOrder = $state(catalog);

	const remote = createCollection({
		key,
		source: async (query, signal) => {
			await delay(1500);
			signal.throwIfAborted();

			return { items: catalog, total: catalog.length };
		},
		pageSize: 6
	});
	const local = createCollection({ key, source: localSource(() => catalog), pageSize: 6 });
	const picking = createCollection({
		key,
		source: localSource(() => catalog),
		pageSize: 6,
		selection: {
			selectable: (product) => (product.id === 3 ? 'Out of stock' : true),
			onchange: (next) => (chosen = next)
		}
	});
	const pending = $derived(remote.status === 'loading');

	function movedBy(order: Product[], { intent }: DataViewReorderEvent<Product>): Product[] {
		const next = order.filter((product) => product.id !== intent.activeId);

		next.splice(intent.toIndex, 0, order[intent.fromIndex]);

		return next;
	}

	async function store(apply: () => void): Promise<void> {
		message = '';
		await delay(400);

		if (failing) throw new Error('The server refused the new order.');

		apply();
	}

	const fail = (error: unknown) => (message = `Order not saved, restored: ${String(error)}`);
</script>

<Story name="List" asChild>
	<div class="frame">
		<DataView items={catalog} {key} listProps={{ 'aria-label': 'Products' }}>
			{#snippet item(product)}
				<strong>{product.name}</strong>
				<p>{product.summary}</p>
			{/snippet}
		</DataView>
	</div>
</Story>

<Story name="Grid" asChild>
	<div class="frame">
		<DataView items={catalog} {key} layout="grid" listProps={{ 'aria-label': 'Products' }}>
			{#snippet item(product)}
				<strong>{product.name}</strong>
				<p>{product.summary}</p>
			{/snippet}
		</DataView>
	</div>
</Story>

<Story name="Layout toggle" asChild>
	<div class="frame">
		<DataView
			collection={local}
			bind:layout
			toggle
			listProps={{ 'aria-label': 'Products' }}
			onlayoutchange={({ layout, previousLayout }) => (changes = `${previousLayout} to ${layout}`)}
		>
			{#snippet item(product, context)}
				<strong>{product.name}</strong>
				{#if context.layout === 'list'}<p>{product.summary}</p>{/if}
			{/snippet}
		</DataView>
		<p>layout: {layout}, last switch: {changes}</p>
	</div>
</Story>

<Story name="Async loading" asChild>
	<div class="frame">
		<DataView
			collection={remote}
			toggle
			listProps={{
				'aria-label': 'Products from the server',
				[createAttachmentKey()]: pending
					? skeleton({ expectedCount: 6, placeholderHeight: '4.5rem' })
					: undefined
			}}
		>
			{#snippet placeholder()}
				<div>
					<strong>Loading a product</strong>
					<p>Loading a summary</p>
				</div>
			{/snippet}
			{#snippet item(product)}
				<strong>{product.name}</strong>
				<p>{product.summary}</p>
			{/snippet}
		</DataView>
		<div class="row">
			<Button label="Reload" variant="secondary" onclick={() => remote.refresh()} />
			<span>status: {remote.status}</span>
		</div>
	</div>
</Story>

<Story name="Empty" asChild>
	<div class="frame">
		<DataView items={[] as Product[]} {key} listProps={{ 'aria-label': 'Products' }}>
			{#snippet item(product)}{product.name}{/snippet}
		</DataView>
		<DataView
			items={[] as Product[]}
			{key}
			layout="grid"
			listProps={{ 'aria-label': 'Archived products' }}
		>
			{#snippet item(product)}{product.name}{/snippet}
			{#snippet empty({ layout })}Nothing archived. Shown as a {layout}.{/snippet}
		</DataView>
	</div>
</Story>

<Story name="Reorder in a list" asChild>
	<div class="frame">
		<label class="row">
			<input type="checkbox" bind:checked={failing} /> The store fails
		</label>
		<DataView
			items={listOrder}
			{key}
			reorderable
			listProps={{ 'aria-label': 'Products in order' }}
			itemLabel={(product) => product.name}
			onreorder={(event) => store(() => (listOrder = movedBy(listOrder, event)))}
			onreordererror={fail}
		>
			{#snippet item(product)}{product.name}{/snippet}
		</DataView>
		<p role="alert">{message}</p>
		<p>order: {listOrder.map((product) => product.name).join(', ')}</p>
	</div>
</Story>

<Story name="Reorder in a grid" asChild>
	<div class="frame">
		<DataView
			items={gridOrder}
			{key}
			layout="grid"
			reorderable={{ pointer: 'item' }}
			listProps={{ 'aria-label': 'Products in order' }}
			itemLabel={(product) => product.name}
			onreorder={(event) => void (gridOrder = movedBy(gridOrder, event))}
		>
			{#snippet item(product)}{product.name}{/snippet}
		</DataView>
		<p>order: {gridOrder.map((product) => product.name).join(', ')}</p>
	</div>
</Story>

<Story name="Selection" asChild>
	<div class="frame">
		<DataView
			collection={picking}
			bind:layout
			toggle
			selection
			listProps={{ 'aria-label': 'Products' }}
			itemLabel={(product) => product.name}
		>
			{#snippet item(product, context)}
				<strong>{product.name}</strong>
				{#if context.layout === 'list'}<p>{product.summary}</p>{/if}
			{/snippet}
		</DataView>
		<p>
			{chosen.size} selected in the {layout}. The kettle cannot be selected. Shift+click, or
			Shift+Space on a focused checkbox, selects the items from the last one toggled.
		</p>
	</div>
</Story>

<Story name="Selection with reorder" asChild>
	<div class="frame">
		<DataView
			items={selectionOrder}
			{key}
			reorderable
			selection
			bind:selected={ordered}
			listProps={{ 'aria-label': 'Products in order' }}
			itemLabel={(product) => product.name}
			onreorder={(event) => void (selectionOrder = movedBy(selectionOrder, event))}
		>
			{#snippet item(product)}{product.name}{/snippet}
		</DataView>
		<p>
			{ordered.size} selected. The handle moves an item and the checkbox selects it; the selection follows
			the item. Shift+click selects a range.
		</p>
	</div>
</Story>

<Story name="Virtual list" asChild>
	<div class="frame">
		<DataView
			items={many}
			{key}
			virtualizer={listVirtualizer}
			listProps={{ 'aria-label': 'Many products' }}
		>
			{#snippet item(product)}
				<strong>{product.name}</strong>
				<p>{product.summary}</p>
				<Button label="Open" variant="secondary" />
			{/snippet}
		</DataView>
		<p>2,000 items of different heights. Focus a button and scroll: its item stays rendered.</p>
	</div>
</Story>

<Story name="Virtual grid" asChild>
	<div class="frame">
		<DataView
			items={many}
			{key}
			layout="grid"
			virtualizer={gridVirtualizer}
			listProps={{ 'aria-label': 'Many products', tabindex: 0 }}
		>
			{#snippet item(product)}
				<strong>{product.name}</strong>
				<p>{product.summary}</p>
			{/snippet}
		</DataView>
		<p>The list takes focus, so the arrow keys scroll it.</p>
	</div>
</Story>

<Story name="Virtual layout toggle" asChild>
	<div class="frame">
		<DataView
			items={many}
			{key}
			bind:layout={virtualLayout}
			toggle
			selection
			bind:selected={virtualChosen}
			virtualizer={switchVirtualizer}
			listProps={{ 'aria-label': 'Many products' }}
			itemLabel={(product) => product.name}
		>
			{#snippet item(product, context)}
				<strong>{product.name}</strong>
				{#if context.layout === 'list'}<p>{product.summary}</p>{/if}
			{/snippet}
		</DataView>
		<p>
			{virtualChosen.size} selected in the {virtualLayout}. One virtualizer serves both layouts.
		</p>
	</div>
</Story>

<style>
	.frame {
		display: grid;
		gap: 1rem;
		width: min(840px, 92vw);
	}

	.row {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	p {
		margin: 0;
	}
</style>
