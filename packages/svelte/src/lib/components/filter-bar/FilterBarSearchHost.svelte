<script lang="ts">
	import { untrack } from 'svelte';
	import {
		accounts,
		accountCriteria,
		accountSorts
	} from '../../test/collection-fixtures.svelte.js';
	import { createCollection } from '../../collection/collection.svelte.js';
	import { localSource } from '../../collection/sources.js';
	import FilterBarSearch from './FilterBarSearch.svelte';

	type Props = {
		debounce?: number;
		/** Wraps the field in a form with a reset button that counts submits. */
		inForm?: boolean;
		/** The starting text of the search criterion. */
		initial?: string;
		/** Shows the field only while true, so a test can destroy it. */
		shown?: boolean;
	};

	let { debounce, inForm = false, initial = '', shown = true }: Props = $props();
	let submits = $state(0);

	const collection = untrack(() =>
		createCollection({
			key: (account) => account.id,
			source: localSource(() => accounts),
			criteria: accountCriteria,
			sort: accountSorts,
			pageSize: 2,
			initial: { criteria: { q: initial } }
		})
	);
</script>

{#snippet field()}
	{#if shown}
		<FilterBarSearch
			query={collection.query}
			id="q"
			definition={collection.definitions.criteria.q}
			{debounce}
		/>
	{/if}
{/snippet}

{#if inForm}
	<form
		onsubmit={(event) => {
			event.preventDefault();
			submits += 1;
		}}
	>
		{@render field()}
		<button type="reset">Reset form</button>
	</form>
{:else}
	{@render field()}
{/if}

<button type="button" onclick={() => (collection.query.criteria.q = 'outside')}>Set outside</button>
<button type="button" onclick={() => (collection.query.criteria.city = 'Malmo')}>Set city</button>
<button type="button" onclick={() => collection.reset()}>Reset criteria</button>
<p data-testid="query">{collection.query.criteria.q}</p>
<p data-testid="results">{collection.result.total}</p>
<p data-testid="submits">{submits}</p>
