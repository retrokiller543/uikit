<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';
	import { Button } from '@tosic/uikit-svelte/button';
	import { Checkbox } from '@tosic/uikit-svelte/checkbox';
	import { createCollection, localSource, selectCriterion } from '@tosic/uikit-svelte/collection';
	import { DataView } from '@tosic/uikit-svelte/data-view';
	import { FilterBar } from '@tosic/uikit-svelte/filter-bar';
	import { Menu } from '@tosic/uikit-svelte/menu';
	import { Nav } from '@tosic/uikit-svelte/nav';
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { Table } from '@tosic/uikit-svelte/table';
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const filters = createCollection({
		key: (account: { id: number; city: string }) => account.id,
		source: localSource(() => [{ id: 1, city: 'Malmo' }]),
		criteria: {
			city: selectCriterion<{ id: number; city: string }, string>({
				label: 'City',
				value: (account) => account.city,
				options: [{ value: 'Malmo', label: 'Malmo' }]
			})
		},
		initial: { criteria: { city: 'Malmo' } }
	});
</script>

<Button>Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Danger</Button>
<Button variant="secondary" disabled>Disabled</Button>
<Button variant="secondary" loading>Loading</Button>
<Tabs
	items={[
		{ id: 'one', label: 'One' },
		{ id: 'two', label: 'Two' }
	]}
	listProps={{ 'aria-label': 'Sections' }}
	value="one"
>
	{#snippet panel(section)}<p>{section.label}</p>{/snippet}
</Tabs>
<Menu
	items={[
		{ value: 'rename', label: 'Rename' },
		{ value: 'copy', label: 'Copy' }
	]}
>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Actions</button>
	{/snippet}
</Menu>
<Nav
	aria-label="Main"
	groups={[
		{
			id: 'g',
			label: 'Group',
			items: [
				{ id: 'a', label: 'Current', href: '#a', current: true },
				{ id: 'b', label: 'Other', href: '#b' }
			]
		}
	]}
/>
<Accordion
	items={[
		{ value: 'a', label: 'First', content: 'One' },
		{ value: 'b', label: 'Second', content: 'Two' }
	]}
/>
<Pagination pages={5} page={2} />
<Table
	aria-label="Accounts"
	items={[
		{ id: 1, name: 'Operating' },
		{ id: 2, name: 'Payroll' }
	]}
	key={(account) => account.id}
	columns={[{ id: 'name', header: 'Name', value: (account) => account.name, sort: true }]}
	onrowactivate={() => {}}
	selection
	selected={new Set([2])}
/>
<DataView
	items={[{ id: 1, name: 'Lamp' }]}
	key={(product) => product.id}
	reorderable
	selection
	listProps={{ 'aria-label': 'Products' }}
>
	{#snippet item(product)}{product.name}{/snippet}
</DataView>
<Checkbox name="terms">
	{#snippet label()}Accept{/snippet}
</Checkbox>
<FilterBar collection={filters} aria-label="Filters" />

<div style="width: 240px; height: 80px">
	<SplitPane
		style="height: 100%"
		panes={[
			{ id: 'one', label: 'One' },
			{ id: 'two', label: 'Two' }
		]}
	/>
</div>
<div style="width: 240px; height: 80px">
	<SplitPane
		style="height: 100%"
		disabled
		panes={[
			{ id: 'one', label: 'One' },
			{ id: 'two', label: 'Two' }
		]}
	/>
</div>
