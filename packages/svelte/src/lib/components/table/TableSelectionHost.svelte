<!-- Test-only: a Table with selection, over plain items with `bind:selected` or over a collection. -->
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import {
		accounts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import type { SelectionChange } from '../../collection/types.js';
	import Table from './Table.svelte';
	import type { TableLabels, TableTemplates } from './types.js';

	type Props = Pick<TableTemplates<Account, string>, 'onrowactivate' | 'rowLabel'> & {
		items?: readonly Account[];
		collection?: AccountCollection;
		selection?: boolean;
		selected?: ReadonlySet<CollectionKey>;
		selectable?: (account: Account) => boolean | string;
		onselectionchange?: (next: ReadonlySet<CollectionKey>, change: SelectionChange) => void;
		labels?: Partial<TableLabels>;
		/** Shows the bound set, to prove the binding. */
		show?: boolean;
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
		<p data-testid="error">{(error as Error).message}</p>
	{/snippet}
</svelte:boundary>
