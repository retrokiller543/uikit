<script lang="ts">
	import type { HTMLAttributes, HTMLTdAttributes } from 'svelte/elements';
	import {
		accounts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import Table from './Table.svelte';
	import type { TableColumn, TableLabels, TableRowContext } from './types.js';

	type Props = {
		nested?: (item: Account, context: TableRowContext, event: MouseEvent) => void;
		items?: readonly Account[];
		collection?: AccountCollection;
		columns?: readonly TableColumn<Account>[];
		key?: (account: Account) => number | string;
		density?: 'compact' | 'comfortable';
		labels?: Partial<TableLabels>;
		custom?: boolean;
		customEmpty?: boolean;
		rowAttributes?: (
			item: Account,
			context: TableRowContext
		) => HTMLAttributes<HTMLTableRowElement> | undefined;
		cellAttributes?: (
			item: Account,
			column: TableColumn<Account>,
			context: TableRowContext
		) => HTMLTdAttributes | undefined;
		onrowactivate?: (item: Account, context: TableRowContext, event: MouseEvent) => void;
	};

	const defaultColumns: readonly TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{
			id: 'balance',
			header: 'Balance',
			value: (account) => account.balance,
			align: 'end',
			sort: true
		},
		{ id: 'active', header: 'Active', value: (account) => String(account.active), align: 'center' }
	];

	let {
		items = accounts,
		collection,
		columns = defaultColumns,
		key = (account) => account.id,
		custom = false,
		customEmpty = false,
		nested,
		...rest
	}: Props = $props();
</script>

{#snippet cell(account: Account, column: TableColumn<Account>, context: { value: unknown })}
	<span data-cell={column.id}>{context.value}</span>
	{#if nested && column.id === 'name' && account.id === 1}
		<Table items={[account]} key={(a) => a.id} {columns} caption="Inner" onrowactivate={nested} />
	{/if}
	{#if column.id === 'name'}
		<a href="#{account.id}">Link</a>
		<span data-no-row-open><i>Skip</i></span>
	{/if}
{/snippet}

{#snippet empty({ columnCount }: { columnCount: number })}
	<span data-empty-columns={columnCount}>Nothing here</span>
{/snippet}

<svelte:boundary>
	{#if collection}
		<Table
			{...rest}
			{collection}
			{columns}
			caption="Accounts"
			cell={custom || nested ? cell : undefined}
			empty={customEmpty ? empty : undefined}
			class="consumer"
			data-testid="table"
		/>
	{:else}
		<Table
			{...rest}
			{items}
			{key}
			{columns}
			caption="Accounts"
			cell={custom || nested ? cell : undefined}
			empty={customEmpty ? empty : undefined}
			class="consumer"
			data-testid="table"
		/>
	{/if}
	{#snippet failed(error)}
		<p data-testid="error">{(error as Error).message}</p>
	{/snippet}
</svelte:boundary>
