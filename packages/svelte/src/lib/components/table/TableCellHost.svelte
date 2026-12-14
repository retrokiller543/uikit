<script lang="ts">
	import { flushSync } from 'svelte';
	import { accounts, type Account } from '../../test/collection-fixtures.svelte.js';
	import Combobox from '../combobox/Combobox.svelte';
	import Popover from '../popover/Popover.svelte';
	import Table from './Table.svelte';
	import type { TableTemplates } from './types.js';

	type Props = Pick<TableTemplates<Account, string>, 'onrowactivate'> & {
		onedit?: () => void;
	};

	let { onrowactivate, onedit }: Props = $props();
	let editing = $state(false);
	const options = [
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar' }
	];
</script>

<Table
	items={accounts.slice(0, 1)}
	key={(account) => account.id}
	columns={[{ id: 'name', header: 'Account', value: (account) => account.name }]}
	caption="Accounts"
	{onrowactivate}
>
	{#snippet cell(_account, _column, context)}
		<span>{context.value}</span>
		<Combobox aria-label="Currency" {options} />
		<Popover>
			{#snippet trigger({ attachment, toggle })}
				<button type="button" onclick={toggle} {@attach attachment}>Details</button>
			{/snippet}
			{#snippet content()}
				<p>Panel text</p>
			{/snippet}
		</Popover>
		{#if editing}
			<input aria-label="New name" />
		{:else}
			<button
				type="button"
				onclick={() => {
					editing = true;
					flushSync();
					onedit?.();
				}}
			>
				Edit
			</button>
		{/if}
	{/snippet}
</Table>
