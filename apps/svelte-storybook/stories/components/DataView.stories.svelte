<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Button } from '@tosic/uikit-svelte/button';
	import { createCollection, localSource } from '@tosic/uikit-svelte/collection';
	import {
		DataView,
		type DataViewLayout,
		type DataViewReorderEvent
	} from '@tosic/uikit-svelte/data-view';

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
	const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	let layout = $state<DataViewLayout>('list');
	let changes = $state('no switch yet');
	let failing = $state(false);
	let message = $state('');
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
	const pending = $derived(remote.status === 'loading');

	function movedBy(order: Product[], { intent }: DataViewReorderEvent<Product>): Product[] {
		const next = order.filter((product) => product.id !== intent.activeId);

		next.splice(intent.toIndex, 0, order[intent.fromIndex]);

		return next;
	}

	async function store(event: DataViewReorderEvent<Product>, apply: () => void): Promise<void> {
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
				<div class="content">
					<strong>{product.name}</strong>
					<span>{product.summary}</span>
				</div>
			{/snippet}
		</DataView>
	</div>
</Story>

<Story name="Grid" asChild>
	<div class="frame">
		<DataView items={catalog} {key} layout="grid" listProps={{ 'aria-label': 'Products' }}>
			{#snippet item(product)}
				<div class="content">
					<strong>{product.name}</strong>
					<span>{product.summary}</span>
				</div>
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
				<div class="content">
					<strong>{product.name}</strong>
					{#if context.layout === 'list'}<span>{product.summary}</span>{/if}
				</div>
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
				<div class="content"><strong>Loading a product</strong><span>Loading a summary</span></div>
			{/snippet}
			{#snippet item(product)}
				<div class="content">
					<strong>{product.name}</strong>
					<span>{product.summary}</span>
				</div>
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
			onreorder={(event) => store(event, () => (listOrder = movedBy(listOrder, event)))}
			onreordererror={fail}
		>
			{#snippet item(product)}
				<div class="content">
					<strong>{product.name}</strong>
					<span>{product.summary}</span>
				</div>
			{/snippet}
		</DataView>
		<p role="alert">{message}</p>
		<p>order: {listOrder.map((product) => product.name).join(', ')}</p>
	</div>
</Story>

<Story name="Reorder in a grid" asChild>
	<div class="frame">
		<label class="row">
			<input type="checkbox" bind:checked={failing} /> The store fails
		</label>
		<DataView
			items={gridOrder}
			{key}
			layout="grid"
			reorderable={{ pointer: 'item' }}
			listProps={{ 'aria-label': 'Products in order' }}
			itemLabel={(product) => product.name}
			onreorder={(event) => store(event, () => (gridOrder = movedBy(gridOrder, event)))}
			onreordererror={fail}
		>
			{#snippet item(product)}
				<div class="content">
					<strong>{product.name}</strong>
					<span>{product.summary}</span>
				</div>
			{/snippet}
		</DataView>
		<p role="alert">{message}</p>
		<p>order: {gridOrder.map((product) => product.name).join(', ')}</p>
	</div>
</Story>

<style>
	.frame {
		display: grid;
		gap: 1rem;
		width: min(840px, 92vw);
	}

	.content {
		display: grid;
		gap: 0.25rem;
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
