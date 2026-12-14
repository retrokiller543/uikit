<!-- Test-only: a Table with selection, over plain items with `bind:selected` or over a collection. -->
<script lang="ts">
	import type { CollectionError, CollectionKey } from '@tosic/uikit-core/collection';
	import { accounts, type Account } from '../../test/collection-fixtures.svelte.js';
	import type { SelectionHostProps } from '../../test/selection-suite.js';
	import Table from './Table.svelte';
	import type { TableLabels, TableTemplates } from './types.js';

	type Props = SelectionHostProps &
		Pick<TableTemplates<Account, string>, 'onrowactivate' | 'rowLabel'> & {
			labels?: Partial<TableLabels>;
		};

	let {
		items = accounts,
		collection,
		selection = true,
		selected = $bindable(new Set<CollectionKey>()),
		show = false,
		selectable,
		onselectionchange,
		...rest
	}: Props = $props();

	const columns = [
		{ id: 'name', header: 'Account', value: (account: Account) => account.name, rowHeader: true },
		{ id: 'balance', header: 'Balance', value: (account: Account) => account.balance }
	];
</script>

<svelte:boundary>
	{#if collection}
		<Table {...rest} {collection} {columns} {selection} caption="Accounts" data-testid="table" />
	{:else}
		<Table
			{...rest}
			{items}
			key={(account) => account.id}
			{columns}
			{selection}
			{selectable}
			{onselectionchange}
			bind:selected
			caption="Accounts"
			data-testid="table"
		/>
	{/if}
	{#if show}<output data-testid="bound">{[...selected].sort().join(',')}</output>{/if}
	{#snippet failed(error)}
		<p data-testid="error-code">{(error as CollectionError).code}</p>
		<p data-testid="error">{(error as CollectionError).message}</p>
	{/snippet}
</svelte:boundary>
