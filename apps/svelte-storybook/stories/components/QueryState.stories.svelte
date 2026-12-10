<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { QueryState, type QueryStatus } from '@tosic/uikit-svelte/query-state';
	import { Skeleton, SkeletonLines } from '@tosic/uikit-svelte/skeleton';

	const { Story } = defineMeta({
		title: 'Components/QueryState',
		component: QueryState,
		tags: ['autodocs']
	});

	const states: QueryStatus[] = ['pending', 'ready', 'refreshing', 'empty', 'error'];
</script>

<script lang="ts">
	let current = $state<QueryStatus>('pending');
	let retained = $state<QueryStatus>('ready');
	let retries = $state(0);
	let draft = $state('Everyday account');
</script>

<Story name="Every state" asChild>
	<div class="column">
		<div class="row" role="group" aria-label="State">
			{#each states as next (next)}
				<button type="button" aria-pressed={current === next} onclick={() => (current = next)}>
					{next}
				</button>
			{/each}
		</div>
		<QueryState
			state={current}
			aria-label="Accounts"
			pendingCount={2}
			errorAnnouncement="Accounts failed to load"
			completeAnnouncement="Accounts loaded"
			onretry={() => (retries += 1)}
		>
			{#snippet pending({ count })}
				{#each { length: count } as _, index (index)}
					<div class="item">
						<Skeleton width={40} height={40} shape="circle" />
						<SkeletonLines lines={2} width="60%" />
					</div>
				{/each}
			{/snippet}
			{#snippet empty()}<p>No accounts yet.</p>{/snippet}
			{#snippet error()}<p>Accounts could not be loaded.</p>{/snippet}
			<ul>
				<li>Everyday account</li>
				<li>Savings</li>
			</ul>
		</QueryState>
		<p>retries: {retries}</p>
	</div>
</Story>

<Story name="Retain stale content" asChild>
	<div class="column">
		<button
			type="button"
			onclick={() => (retained = retained === 'ready' ? 'refreshing' : 'ready')}
		>
			{retained === 'ready' ? 'Refresh' : 'Finish refresh'}
		</button>
		<QueryState state={retained} aria-label="Account name" retainStale>
			{#snippet refreshing()}<small>Updating...</small>{/snippet}
			<label>Name <input bind:value={draft} /></label>
		</QueryState>
	</div>
</Story>

<style>
	.column {
		display: grid;
		gap: var(--space-3);
		width: min(26rem, calc(100vw - 3rem));
		justify-items: start;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.item {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-surface);
	}

	p {
		margin: 0;
	}
</style>
