<script lang="ts">
	import {
		accounts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import { createAttachmentKey } from 'svelte/attachments';
	import { skeleton } from '../../attachments/index.js';
	import DataView from './DataView.svelte';
	import type { DataViewItemContext, DataViewLayout, DataViewProps } from './types.js';

	type Props = Pick<
		DataViewProps<Account>,
		| 'layout'
		| 'toggle'
		| 'labels'
		| 'reorderable'
		| 'onreorder'
		| 'onreordererror'
		| 'itemLabel'
		| 'onlayoutchange'
	> & {
		items?: readonly Account[];
		collection?: AccountCollection;
		customEmpty?: boolean;
		withPlaceholder?: boolean;
		skeletonList?: boolean;
		dir?: 'ltr' | 'rtl';
		attributes?: boolean;
		style?: string;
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

	const source = $derived(
		collection ? { collection } : { items, key: (account: Account) => account.id }
	);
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

<DataView
	{...rest}
	{...source}
	bind:layout
	{item}
	empty={customEmpty ? empty : undefined}
	placeholder={withPlaceholder ? placeholder : undefined}
	itemAttributes={attributes ? itemAttributes : undefined}
	{listProps}
	class="consumer"
	data-testid="view"
/>
