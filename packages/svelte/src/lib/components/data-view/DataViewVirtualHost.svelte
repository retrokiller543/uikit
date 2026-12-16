<!--
	Test-only: a DataView with a virtualizer, over plain accounts or a collection. Its list is 100px
	high and its items 20px, so five rows are in view. A grid has three columns of at least 100px.
-->
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import type { Account, AccountCollection } from '../../test/collection-fixtures.svelte.js';
	import DataView from './DataView.svelte';
	import type {
		DataViewItemContext,
		DataViewLayout,
		DataViewReorderEvent,
		DataViewReorderOptions
	} from './types.js';
	import type { DataViewVirtualizer } from './virtual-types.js';

	type Props = {
		items?: readonly Account[];
		collection?: AccountCollection;
		virtualizer?: DataViewVirtualizer;
		layout?: DataViewLayout;
		toggle?: boolean;
		reorderable?: boolean | DataViewReorderOptions;
		onreorder?: (event: DataViewReorderEvent<Account>) => void | Promise<unknown>;
		selection?: boolean;
		selected?: ReadonlySet<CollectionKey>;
		withPlaceholder?: boolean;
		/** Called when an item's element is mounted, and its result when it is unmounted. */
		onitem?: (id: number) => () => void;
		/** The id of the item whose input takes focus as soon as it is mounted. */
		focusOnMount?: number;
		onfocusin?: () => void;
		onfocusout?: () => void;
		/** The style of the root element. */
		style?: string;
		/** The style of the list element. */
		listStyle?: string;
		/** The height of every item, or of each item by id. */
		itemHeight?: number | ((id: number) => number);
		/** The key of each item, by default its id. */
		key?: (account: Account) => CollectionKey;
	};

	let {
		items = [],
		collection,
		layout = $bindable('list'),
		selected = $bindable(new Set<CollectionKey>()),
		withPlaceholder = false,
		onitem,
		focusOnMount,
		onfocusin,
		onfocusout,
		style = 'width: 330px; --ui-data-view-min-item-width: 100px',
		listStyle = 'height: 100px',
		itemHeight = 20,
		key = (account) => account.id,
		...rest
	}: Props = $props();

	const listProps = $derived({
		'aria-label': 'Accounts',
		onfocusin,
		onfocusout,
		style: listStyle
	});
	const itemAttributes = $derived((account: Account) => ({
		style: `height: ${typeof itemHeight === 'number' ? itemHeight : itemHeight(account.id)}px; overflow: hidden`
	}));
</script>

{#snippet item(account: Account, context: DataViewItemContext)}
	<input
		aria-label={account.name}
		data-testid="input-{account.id}"
		{@attach (input) => {
			if (account.id === focusOnMount) input.focus();
		}}
		{@attach () => onitem?.(account.id)}
	/>
	<button data-testid="button-{account.id}">Open</button>
	<span data-testid="context-{account.id}">{context.index}/{context.count}</span>
{/snippet}

{#snippet placeholder()}
	<div data-testid="placeholder">Loading</div>
{/snippet}

{#if collection}
	<DataView
		{...rest}
		{collection}
		bind:layout
		{item}
		{itemAttributes}
		{listProps}
		{style}
		data-testid="view"
	/>
{:else}
	<DataView
		{...rest}
		{items}
		{key}
		bind:selected
		bind:layout
		{item}
		{itemAttributes}
		placeholder={withPlaceholder ? placeholder : undefined}
		{listProps}
		{style}
		data-testid="view"
	/>
{/if}
<output data-testid="selected">{selected.size}</output>
