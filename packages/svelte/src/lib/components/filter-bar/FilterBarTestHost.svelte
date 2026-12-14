<script lang="ts">
	import { untrack } from 'svelte';
	import {
		accountCriteria,
		accountSorts,
		accounts as fixtures,
		type Account
	} from '../../test/collection-fixtures.svelte.js';
	import { createCollection } from '../../collection/collection.svelte.js';
	import { localSource } from '../../collection/sources.js';
	import FilterBar from './FilterBar.svelte';
	import type { FilterBarProps } from './types.js';

	type Props = {
		criteria?: FilterBarProps<'q' | 'city' | 'active' | 'balance'>['criteria'];
		sort?: boolean;
		summary?: boolean;
		debounce?: number;
		labels?: FilterBarProps['labels'];
		inForm?: boolean;
		withoutSorts?: boolean;
		initialActive?: boolean;
		tabindex?: number;
	};

	let { inForm = false, withoutSorts = false, initialActive = false, ...rest }: Props = $props();

	let submits = $state(0);
	let items = $state<Account[]>([...fixtures]);
	const collection = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => items),
		criteria: accountCriteria,
		sort: untrack(() => withoutSorts) ? ({} as typeof accountSorts) : accountSorts,
		initial: untrack(() => initialActive) ? { criteria: { balance: { min: 500 } } } : undefined
	});
	const { query } = collection;
</script>

{#snippet bar()}
	<FilterBar {...rest} {collection} aria-label="Accounts" />
{/snippet}

{#if inForm}
	<form
		onsubmit={(event) => {
			event.preventDefault();
			submits++;
		}}
	>
		{@render bar()}
		<button type="reset">Reset form</button>
	</form>
{:else}
	{@render bar()}
{/if}
<button type="button" onclick={() => (query.sort = [{ id: 'name', direction: 'descending' }])}>
	Sort outside
</button>
<button type="button" onclick={() => (query.criteria.active = true)}>Active outside</button>
<button
	type="button"
	onclick={() => items.push({ id: 9, name: 'Extra', balance: 1, active: true })}
>
	Add account
</button>
<output data-testid="submits">{submits}</output>
<output data-testid="query">
	{JSON.stringify({ criteria: query.criteria, sort: query.sort })}
</output>
