<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { createCollection, localSource } from '@tosic/uikit-svelte/collection';
	import { Pagination } from '@tosic/uikit-svelte/pagination';

	const { Story } = defineMeta({
		title: 'Components/Pagination',
		component: Pagination,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	type Account = { id: number; name: string };

	const accounts: Account[] = Array.from({ length: 87 }, (_, index) => ({
		id: index + 1,
		name: `Account ${index + 1}`
	}));
	const collection = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		pageSize: 10
	});
	const sized = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		pageSize: 10
	});
	let page = $state(4);
	let reported = $state('none');
</script>

<Story name="Model" asChild>
	<div class="frame">
		<ul>
			{#each collection.result.entries as { item: account, key } (key)}
				<li>{account.name}</li>
			{/each}
		</ul>
		<Pagination {collection} aria-label="Accounts pages" />
	</div>
</Story>

<Story name="Standalone" asChild>
	<div class="frame">
		<Pagination
			bind:page
			pages={12}
			aria-label="Standalone pages"
			onpagechange={({ page, previousPage }) => (reported = `${previousPage} to ${page}`)}
		/>
		<p>page: {page}, last change: {reported}</p>
	</div>
</Story>

<Story name="Links" asChild>
	<div class="frame">
		<Pagination page={3} pages={8} href={(target) => `#page-${target}`} aria-label="Link pages" />
		<Pagination page={1} pages={8} href={(target) => `#page-${target}`} aria-label="At the start" />
	</div>
</Story>

<Story name="Status and page sizes" asChild>
	<div class="frame">
		<ul>
			{#each sized.result.entries as { item: account, key } (key)}
				<li>{account.name}</li>
			{/each}
		</ul>
		<Pagination
			collection={sized}
			status
			pageSizes={[5, 10, 25, Infinity]}
			aria-label="Sized pages"
		/>
	</div>
</Story>

<Story name="Wide range" asChild>
	<div class="frame">
		<Pagination page={20} pages={40} siblings={2} boundaries={2} aria-label="Wide range" />
	</div>
</Story>

<Story name="Disabled" asChild>
	<div class="frame">
		<Pagination page={3} pages={8} disabled aria-label="Disabled buttons" />
		<Pagination
			page={3}
			pages={8}
			disabled
			href={(target) => `#page-${target}`}
			aria-label="Disabled links"
		/>
	</div>
</Story>

<style>
	.frame {
		display: grid;
		gap: 1rem;
		width: min(720px, 90vw);
	}

	p,
	ul {
		margin: 0;
	}
</style>
