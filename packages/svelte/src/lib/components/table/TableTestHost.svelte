<script lang="ts">
	import {
		accounts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import type { SnippetOrLabel } from '../../utils/index.js';
	import Table from './Table.svelte';
	import type { TableColumn, TableLabels, TableProps, TableTemplates } from './types.js';

	type Props = Pick<
		TableTemplates<Account, string>,
		'rowAttributes' | 'cellAttributes' | 'onrowactivate' | 'rowLabel'
	> & {
		nested?: TableTemplates<Account, string>['onrowactivate'];
		items?: readonly Account[];
		collection?: AccountCollection;
		columns?: readonly TableColumn<Account>[];
		key?: (account: Account) => number | string;
		density?: TableProps<Account>['density'];
		labels?: Partial<TableLabels>;
		custom?: boolean;
		customEmpty?: boolean;
		caption?: SnippetOrLabel;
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
		caption = 'Accounts',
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
			{caption}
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
			{caption}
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
