<script lang="ts">
	import {
		accounts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import { createAttachmentKey } from 'svelte/attachments';
	import { skeleton } from '../../attachments/index.js';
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
		layout?: DataViewLayout;
		toggle?: boolean;
		labels?: Partial<DataViewLabels>;
		customEmpty?: boolean;
		withPlaceholder?: boolean;
		skeletonList?: boolean;
		dir?: 'ltr' | 'rtl';
		attributes?: boolean;
		style?: string;
		reorderable?: boolean | DataViewReorderOptions;
		onreorder?: (event: DataViewReorderEvent<Account>) => void | Promise<unknown>;
		onreordererror?: (error: unknown, event: DataViewReorderEvent<Account>) => void;
		itemLabel?: (account: Account) => string;
		onlayoutchange?: (change: { layout: DataViewLayout; previousLayout: DataViewLayout }) => void;
	};

	let {
		items = accounts,
		collection,
		layout = $bindable('list'),
		customEmpty = false,
		withPlaceholder = false,
		skeletonList = false,
		attributes = false,
		...rest
	}: Props = $props();

	const skeletonKey = createAttachmentKey();
	const listProps = $derived({
		'aria-label': 'Accounts',
		class: 'list',
		'data-layout': 'x',
		[skeletonKey]:
			skeletonList && collection?.status === 'loading' ? skeleton({ expectedCount: 2 }) : undefined
	});

	function itemAttributes(account: Account, context: DataViewItemContext) {
		return {
			class: 'extra',
			'data-key': 'x',
			'aria-posinset': 99,
			'data-extra': `${account.id}-${context.index}`
		};
	}
</script>

{#snippet item(account: Account, context: DataViewItemContext)}
	<label>
		{account.name}
		<input data-testid="input-{account.id}" data-layout-seen={context.layout} />
	</label>
	<span data-testid="context-{account.id}">{context.index}/{context.count}</span>
{/snippet}

{#snippet empty({ layout: shown }: { layout: DataViewLayout })}
	<span data-testid="custom-empty">Nothing in {shown}</span>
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
		empty={customEmpty ? empty : undefined}
		placeholder={withPlaceholder ? placeholder : undefined}
		itemAttributes={attributes ? itemAttributes : undefined}
		{listProps}
		class="consumer"
		data-testid="view"
	/>
{:else}
	<DataView
		{...rest}
		{items}
		key={(account) => account.id}
		bind:layout
		{item}
		empty={customEmpty ? empty : undefined}
		placeholder={withPlaceholder ? placeholder : undefined}
		itemAttributes={attributes ? itemAttributes : undefined}
		{listProps}
		class="consumer"
		data-testid="view"
	/>
{/if}
