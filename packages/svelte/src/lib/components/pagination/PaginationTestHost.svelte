<script lang="ts">
	import { untrack } from 'svelte';
	import {
		accountCriteria,
		accountSorts,
		type Account,
		type AccountCollection
	} from '../../test/collection-fixtures.svelte.js';
	import { createCollection } from '../../collection/collection.svelte.js';
	import { localSource } from '../../collection/sources.js';
	import Pagination from './Pagination.svelte';
	import type { PaginationLabels, PaginationPageChange } from './types.js';

	type Props = {
		/** Standalone: the number of pages. */
		pages?: number;
		/** Standalone: the starting page, bound to the host. */
		initialPage?: number;
		/** Model mode: a collection of this many generated accounts, with `pageSize` per page. */
		local?: number;
		/** Model mode: a collection made by the test. */
		collection?: AccountCollection;
		pageSize?: number;
		pageSizes?: readonly number[];
		siblings?: number;
		boundaries?: number;
		status?: boolean;
		disabled?: boolean;
		/** Wraps Pagination in a form with a reset button. */
		inForm?: boolean;
		href?: (page: number) => string;
		labels?: Partial<PaginationLabels>;
		onpagechange?: (change: PaginationPageChange) => void;
	};

	let {
		pages = 5,
		initialPage = 1,
		local,
		collection,
		pageSize = 10,
		pageSizes,
		inForm = false,
		onpagechange,
		...rest
	}: Props = $props();
	let page = $state(untrack(() => initialPage));

	const model = untrack(() => {
		if (collection) return collection;

		if (local === undefined) return undefined;

		const accounts: Account[] = Array.from({ length: local }, (_, index) => ({
			id: index + 1,
			name: `Account ${index + 1}`,
			balance: index,
			active: true
		}));

		return createCollection({
			key: (account) => account.id,
			source: localSource(() => accounts),
			criteria: accountCriteria,
			sort: accountSorts,
			pageSize
		});
	});
</script>

{#snippet pager(collection: AccountCollection)}
	<Pagination {...rest} {collection} {pageSizes} {onpagechange} />
{/snippet}

{#if model}
	{#if inForm}
		<form>
			{@render pager(model)}
			<button type="reset">Reset</button>
		</form>
	{:else}
		{@render pager(model)}
	{/if}
	<p data-testid="query">{model.query.page}/{model.query.pageSize}</p>
{:else}
	<Pagination {...rest} bind:page {pages} {onpagechange} class="custom" />
	<p data-testid="page">{page}</p>
{/if}
