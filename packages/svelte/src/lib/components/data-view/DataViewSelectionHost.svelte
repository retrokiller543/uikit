<!-- Test-only: a DataView with selection, over plain items with `bind:selected` or over a collection. -->
<script lang="ts">
	import type { CollectionError, CollectionKey } from '@tosic/uikit-core/collection';
	import { accounts, type Account } from '../../test/collection-fixtures.svelte.js';
	import type { SelectionHostProps } from '../../test/selection-suite.js';
	import DataView from './DataView.svelte';
	import type {
		DataViewItemContext,
		DataViewLabels,
		DataViewLayout,
		DataViewReorderEvent,
		DataViewReorderOptions
	} from './types.js';

	type Props = SelectionHostProps & {
		labels?: Partial<DataViewLabels>;
		layout?: DataViewLayout;
		toggle?: boolean;
		reorderable?: boolean | DataViewReorderOptions;
		onreorder?: (event: DataViewReorderEvent<Account>) => void | Promise<unknown>;
		itemLabel?: (account: Account) => string;
		withPlaceholder?: boolean;
		style?: string;
	};

	let {
		items = accounts,
		collection,
		selection = true,
		selected = $bindable(new Set<CollectionKey>()),
		layout = $bindable('list'),
		withPlaceholder = false,
		show = false,
		selectable,
		onselectionchange,
		...rest
	}: Props = $props();
</script>

{#snippet item(account: Account, context: DataViewItemContext)}
	<span data-testid="name-{account.id}">{account.name}</span>
	<span data-testid="state-{account.id}">{context.selected}/{context.disabled}</span>
{/snippet}

{#snippet placeholder()}
	<div data-testid="placeholder">Loading</div>
{/snippet}

<svelte:boundary>
	{#if collection}
		<DataView
			{...rest}
			{collection}
			{selection}
			bind:layout
			{item}
			placeholder={withPlaceholder ? placeholder : undefined}
			listProps={{ 'aria-label': 'Accounts' }}
			data-testid="view"
		/>
	{:else}
		<DataView
			{...rest}
			{items}
			key={(account) => account.id}
			{selection}
			{selectable}
			{onselectionchange}
			bind:selected
			bind:layout
			{item}
			placeholder={withPlaceholder ? placeholder : undefined}
			listProps={{ 'aria-label': 'Accounts' }}
			data-testid="view"
		/>
	{/if}
	{#if show}<output data-testid="bound">{[...selected].sort().join(',')}</output>{/if}
	{#snippet failed(error)}
		<p data-testid="error-code">{(error as CollectionError).code}</p>
		<p data-testid="error">{(error as CollectionError).message}</p>
	{/snippet}
</svelte:boundary>
