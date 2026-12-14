<script lang="ts">
	import {
		accountCriteria,
		accountQuery,
		accounts,
		accountSorts
	} from '../test/collection-fixtures.svelte.js';
	import { createCollection } from './collection.svelte.js';
	import { externalSource, localSource } from './sources.js';

	const secondPage = accountQuery({ page: 2 });
	const shared = {
		key: (account: { id: number }) => account.id,
		criteria: accountCriteria,
		sort: accountSorts,
		pageSize: 2
	};
	const local = createCollection({ ...shared, source: localSource(() => accounts) });
	const client = createCollection({
		...shared,
		source: () => Promise.resolve({ items: accounts, total: accounts.length })
	});
	const external = createCollection({
		...shared,
		source: externalSource({
			initial: {
				items: accounts.slice(2),
				total: 3,
				query: secondPage
			},
			onquery: () => {}
		})
	});
	const pastEnd = createCollection({
		...shared,
		source: externalSource({
			initial: { items: accounts.slice(3), total: 3, query: accountQuery({ page: 9 }) },
			onquery: () => {}
		})
	});
	const views = { local, client, external, pastEnd };
</script>

{#each Object.entries(views) as [name, collection] (name)}
	<ul aria-label={name} data-status={collection.status} data-page={collection.result.page}>
		{#each collection.result.entries as entry (entry.key)}
			<li>{entry.item.name}</li>
		{/each}
	</ul>
{/each}
