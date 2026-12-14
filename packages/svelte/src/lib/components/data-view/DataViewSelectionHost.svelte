<!-- Test-only: a DataView with selection, over plain items with `bind:selected` or over a collection. -->
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import {
		accounts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import type { SelectionChange } from '../../collection/types.js';
	import DataView from './DataView.svelte';
	import type {
		DataViewItemContext,
		DataViewLabels,
		DataViewLayout,
		DataViewReorderEvent,
		DataViewReorderOptions
	} from './types.js';

	type Props = {
		items?: readonly Account[];
		collection?: AccountCollection;
		selection?: boolean;
		selected?: ReadonlySet<CollectionKey>;
		selectable?: (account: Account) => boolean | string;
		onselectionchange?: (next: ReadonlySet<CollectionKey>, change: SelectionChange) => void;
		labels?: Partial<DataViewLabels>;
		layout?: DataViewLayout;
		toggle?: boolean;
		reorderable?: boolean | DataViewReorderOptions;
		onreorder?: (event: DataViewReorderEvent<Account>) => void | Promise<unknown>;
		itemLabel?: (account: Account) => string;
		withPlaceholder?: boolean;
		style?: string;
		/** Shows the bound set, to prove the binding. */
		show?: boolean;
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
		<p data-testid="error">{(error as Error).message}</p>
	{/snippet}
</svelte:boundary>
