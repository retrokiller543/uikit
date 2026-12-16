<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import {
		booleanCriterion,
		createCollection,
		customCriterion,
		localSource,
		rangeCriterion,
		searchCriterion,
		selectCriterion,
		sortBy
	} from '@tosic/uikit-svelte/collection';
	import { FilterBar } from '@tosic/uikit-svelte/filter-bar';

	type Account = { id: number; name: string; city: string; balance: number; active: boolean };

	const { Story } = defineMeta({
		title: 'Components/FilterBar',
		component: FilterBar,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	const cities = ['Stockholm', 'Malmo', 'Gothenburg', 'Uppsala'];
	const cityOptions = cities.map((city) => ({ value: city, label: city }));
	const accounts: Account[] = Array.from({ length: 16 }, (_, index) => ({
		id: index + 1,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel'][index % 4] + ` ${index + 1}`,
		city: cities[(index * 3) % cities.length],
		balance: ((index * 7919) % 5000) - 500,
		active: index % 3 !== 0
	}));

	const criteria = {
		q: searchCriterion<Account>({
			label: 'Search',
			value: [(account) => account.name, (account) => account.city]
		}),
		active: booleanCriterion<Account>({ label: 'Active only', value: (account) => account.active }),
		city: selectCriterion<Account, string>({
			label: 'City',
			value: (account) => account.city,
			options: cityOptions
		}),
		cities: selectCriterion<Account, string>({
			label: 'Cities',
			value: (account) => account.city,
			multiple: true,
			options: cityOptions
		}),
		balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const sorts = {
		name: sortBy<Account>({ label: 'Name', value: (account) => account.name }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const keyOf = (account: Account) => account.id;
	const source = localSource(() => accounts);

	const standard = createCollection({ key: keyOf, source, criteria, sort: sorts });
	const subset = createCollection({ key: keyOf, source, criteria, sort: sorts });
	const custom = createCollection({
		key: keyOf,
		source,
		criteria: {
			...criteria,
			floor: customCriterion<Account, number>({
				label: 'Balance floor',
				defaultValue: -500,
				match: (account, floor) => account.balance >= floor
			})
		}
	});
	const relabelled = createCollection({ key: keyOf, source, criteria, sort: sorts });
</script>

{#snippet list(entries: readonly { item: Account }[])}
	<ul>
		{#each entries as { item: account } (account.id)}
			<li>{account.name}, {account.city}, {account.balance}</li>
		{/each}
	</ul>
{/snippet}

<Story name="Default" asChild>
	<div class="frame">
		<FilterBar collection={standard} aria-label="Filter accounts" />
		{@render list(standard.result.entries)}
	</div>
</Story>

<Story name="Subset, order and debounce" asChild>
	<div class="frame">
		<FilterBar
			collection={subset}
			criteria={['balance', 'q', 'cities']}
			debounce={300}
			sort={false}
			aria-label="Filter by balance"
		/>
		{@render list(subset.result.entries)}
	</div>
</Story>

<Story name="Custom criterion" asChild>
	<div class="frame">
		<FilterBar
			collection={custom}
			criteria={['q', 'floor']}
			labels={{ value: (label, _text, { value }) => `${label}: at least ${value}` }}
			aria-label="Filter with a floor"
		>
			{#snippet criterion({ definition, value, set })}
				<label>
					{definition.label}
					<input
						type="range"
						min="-500"
						max="4500"
						step="500"
						value={value as number}
						oninput={(event) => set(Number(event.currentTarget.value))}
					/>
				</label>
			{/snippet}
		</FilterBar>
		{@render list(custom.result.entries)}
	</div>
</Story>

<Story name="Actions and labels" asChild>
	<div class="frame">
		<FilterBar
			collection={relabelled}
			criteria={['q', 'city', 'balance']}
			aria-label="Filter accounts by city"
			labels={{
				any: 'All',
				clear: (label) => `Remove ${label} filter`,
				reset: 'Clear filters',
				sort: 'Order by',
				sortDefault: 'Original order',
				sortOption: (label, direction) => `${label}, ${direction === 'ascending' ? 'up' : 'down'}`,
				results: (total) => `${total} accounts`
			}}
		>
			{#snippet actions()}
				<button type="button" onclick={() => (relabelled.query.criteria.balance = { max: 0 })}>
					Overdrawn
				</button>
			{/snippet}
		</FilterBar>
		{@render list(relabelled.result.entries)}
	</div>
</Story>

<style>
	.frame {
		display: grid;
		gap: 1rem;
		width: min(900px, 90vw);
	}

	ul {
		margin: 0;
	}
</style>
