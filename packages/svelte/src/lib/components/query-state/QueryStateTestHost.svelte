<script lang="ts">
	import { untrack } from 'svelte';
	import QueryState from './QueryState.svelte';
	import type { PendingKind, QueryStatus } from './types.js';

	type Props = {
		initial?: QueryStatus;
		retainStale?: boolean;
		pendingKind?: PendingKind;
		pendingCount?: number;
		retryLabel?: string;
		withRetry?: boolean;
		retryTo?: QueryStatus;
		named?: boolean;
	};

	let {
		initial = 'ready',
		retainStale = false,
		pendingKind,
		pendingCount,
		retryLabel,
		withRetry = true,
		retryTo,
		named = true
	}: Props = $props();

	let status = $state<QueryStatus>(untrack(() => initial));
	let retries = $state(0);
	let draft = $state('');
</script>

{#each ['initial', 'pending', 'ready', 'refreshing', 'empty', 'error'] as const as next (next)}
	<button type="button" onclick={() => (status = next)}>{next}</button>
{/each}

<QueryState
	state={status}
	{...(named ? { 'aria-label': 'Account import' } : {}) as { 'aria-label': string }}
	{retainStale}
	{pendingKind}
	{pendingCount}
	{retryLabel}
	errorAnnouncement="Import failed"
	completeAnnouncement="Import complete"
	onretry={withRetry
		? () => {
				retries += 1;
				if (retryTo) status = retryTo;
			}
		: undefined}
	class="custom-region"
>
	{#snippet pending(geometry)}
		<p data-testid="pending">{geometry.kind} x{geometry.count}</p>
		<button type="button">Unreachable</button>
	{/snippet}
	{#snippet refreshing()}<p data-testid="refreshing">Updating</p>{/snippet}
	{#snippet empty()}<p>No accounts.</p>{/snippet}
	{#snippet error()}<p>Unable to import this statement.</p>{/snippet}
	<input aria-label="Draft" bind:value={draft} />
	<p>Imported accounts.</p>
</QueryState>
<output>{retries}</output>
