<script lang="ts">
	import { accountCriteria, accounts } from '../test/collection-fixtures.svelte.js';
	import { createCollection } from './collection.svelte.js';
	import { localSource } from './sources.js';

	const collection = createCollection({
		key: (account) => account.id,
		source: localSource(() => accounts),
		criteria: accountCriteria
	});
</script>

<input type="search" aria-label="Search" bind:value={collection.query.criteria.q} />
<select aria-label="City" bind:value={collection.query.criteria.city}>
	<option value={null}>Any</option>
	{#each accountCriteria.city.options ?? [] as option (option.value)}
		<option value={option.value}>{option.label}</option>
	{/each}
</select>
<ul>
	{#each collection.result.entries as entry (entry.key)}
		<li>{entry.item.name}</li>
	{/each}
</ul>
