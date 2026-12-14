<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Badge } from '@tosic/uikit-svelte/badge';
	import { Button } from '@tosic/uikit-svelte/button';
	import {
		createCollection,
		localSource,
		sortBy,
		type SortKey
	} from '@tosic/uikit-svelte/collection';
	import { Pagination } from '@tosic/uikit-svelte/pagination';
	import { Table, type TableColumn } from '@tosic/uikit-svelte/table';

	const { Story } = defineMeta({
		title: 'Components/Table',
		component: Table,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	type Account = {
		id: number;
		name: string;
		owner: string;
		status: 'active' | 'frozen' | 'closed';
		balance: number;
	};

	const owners = ['Ada Lind', 'Noor Haddad', 'Sven Berg', 'Mina Ortiz', 'Jules Okoye'];
	const statuses: Account['status'][] = ['active', 'active', 'frozen', 'active', 'closed'];
	const accounts: Account[] = Array.from({ length: 27 }, (_, index) => ({
		id: 1001 + index,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel', 'Tax'][index % 5] + ` ${index + 1}`,
		owner: owners[(index * 3) % owners.length],
		status: statuses[(index * 2) % statuses.length],
		balance: ((index * 7919) % 9000) - 1500
	}));
	const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

	const columns: TableColumn<Account>[] = [
		{
			id: 'name',
			header: 'Account',
			value: (account) => account.name,
			sort: true,
			rowHeader: true
		},
		{ id: 'owner', header: 'Owner', value: (account) => account.owner, sort: true },
		{ id: 'status', header: 'Status', value: (account) => account.status, align: 'center' },
		{
			id: 'balance',
			header: 'Balance (EUR)',
			value: (account) => account.balance,
			align: 'end',
			sort: 'balance'
		}
	];
	const sorts = {
		name: sortBy<Account>({ label: 'Account', value: (account) => account.name }),
		owner: sortBy<Account>({ label: 'Owner', value: (account) => account.owner }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};

	const paged = createCollection({
		key: (account: Account) => account.id,
		source: localSource(() => accounts),
		sort: sorts,
		pageSize: 8
	});

	function compareBy(sort: SortKey | undefined): (left: Account, right: Account) => number {
		const field = (sort?.id ?? 'id') as keyof Account;
		const direction = sort?.direction === 'descending' ? -1 : 1;

		return (left, right) =>
			direction * (left[field] < right[field] ? -1 : Number(left[field] > right[field]));
	}

	let loads = $state(0);
	const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	const remote = createCollection({
		key: (account: Account) => account.id,
		sort: sorts,
		pageSize: 8,
		source: async (query, signal) => {
			const rows = [...accounts].sort(compareBy(query.sort[0]));
			const start = (query.page - 1) * (query.pageSize as number);

			loads += 1;
			await delay(1200);
			signal.throwIfAborted();

			return { items: rows.slice(start, start + (query.pageSize as number)), total: rows.length };
		}
	});

	let opened = $state('nothing yet');
</script>

<Story name="Items with sorting" asChild>
	<div class="frame">
		<Table
			caption="Accounts"
			items={accounts.slice(0, 6)}
			key={(account) => account.id}
			{columns}
		/>
	</div>
</Story>

<Story name="Compact" asChild>
	<div class="frame">
		<Table
			caption="Accounts"
			density="compact"
			items={accounts.slice(0, 6)}
			key={(account) => account.id}
			{columns}
		/>
	</div>
</Story>

<Story name="Collection with pagination" asChild>
	<div class="frame">
		<Table caption="All accounts" collection={paged} {columns} />
		<Pagination collection={paged} status aria-label="Account pages" />
	</div>
</Story>

<Story name="Async loading" asChild>
	<div class="frame">
		<Table caption="Accounts from the server" collection={remote} {columns} />
		<div class="row">
			<Pagination collection={remote} status aria-label="Server pages" />
			<Button label="Refresh" variant="secondary" onclick={() => remote.refresh()} />
		</div>
		<p>status: {remote.status}, loads: {loads}</p>
	</div>
</Story>

<Story name="Empty" asChild>
	<div class="frame">
		<Table
			caption="Closed accounts"
			items={[] as Account[]}
			key={(account) => account.id}
			{columns}
		/>
		<Table
			aria-label="Closed accounts, custom message"
			items={[] as Account[]}
			key={(account) => account.id}
			{columns}
		>
			{#snippet empty()}Nothing here. Closed accounts appear after the month ends.{/snippet}
		</Table>
	</div>
</Story>

<Story name="Row activation" asChild>
	<div class="frame">
		<Table
			caption="Accounts, click a row or tab to its hidden button"
			items={accounts.slice(0, 6)}
			key={(account) => account.id}
			{columns}
			rowLabel={(account) => account.name}
			onrowactivate={(account) => (opened = account.name)}
		/>
		<p>opened: {opened}</p>
	</div>
</Story>

<Story name="Custom cells" asChild>
	<div class="frame">
		<Table
			caption="Accounts with custom cells"
			items={accounts.slice(0, 6)}
			key={(account) => account.id}
			{columns}
			onrowactivate={(account) => (opened = account.name)}
			rowLabel={(account) => account.name}
		>
			{#snippet cell(account, column, context)}
				{#if column.id === 'status'}
					<Badge
						variant={account.status === 'active'
							? 'success'
							: account.status === 'frozen'
								? 'warning'
								: 'neutral'}
					>
						{account.status}
					</Badge>
				{:else if column.id === 'owner'}
					<a href="#owner-{account.id}">{account.owner}</a>
				{:else if column.id === 'balance'}
					{money.format(account.balance)}
				{:else}
					{context.value}
				{/if}
			{/snippet}
		</Table>
		<p>opened: {opened}</p>
	</div>
</Story>

<style>
	.frame {
		display: grid;
		gap: 1rem;
		width: min(840px, 92vw);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	p {
		margin: 0;
	}
</style>
