<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import type { SkeletonAnimation } from '@tosic/uikit-svelte/attachments';

	const { Story } = defineMeta({
		title: 'Attachments/Skeleton',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`skeleton()` paints the real markup as a loading placeholder: text becomes text runs, media and controls become blocks, and the subtree is inert and `aria-busy`. Pass a promise to clear it when the promise settles; with `expectedCount` it also generates placeholder rows for a list that is still empty. Themes paint it through `--ui-skeleton-fill` and `--ui-skeleton-sheen`.'
				}
			}
		},
		args: { loading: true, animation: 'wave' as SkeletonAnimation },
		argTypes: {
			loading: { control: 'boolean' },
			animation: { control: 'inline-radio', options: ['wave', 'pulse', 'none'] }
		}
	});
</script>

<script lang="ts">
	import { skeleton } from '@tosic/uikit-svelte/attachments';

	type Entry = { id: number; merchant: string; when: string; amount: string };

	let entries = $state.raw<Entry[]>([]);
	let request = $state.raw(load());

	// Stands in for a fetch: resolves after a second and fills the list.
	function load(): Promise<void> {
		entries = [];
		return new Promise((resolve) => setTimeout(resolve, 1000)).then(() => {
			entries = [
				{ id: 1, merchant: 'Coffee House', when: 'Today', amount: '-$4.80' },
				{ id: 2, merchant: 'Salary', when: 'Yesterday', amount: '$3,240.00' },
				{ id: 3, merchant: 'Electric utility', when: '18 Aug', amount: '-$86.20' }
			];
		});
	}
</script>

<Story name="Existing content">
	{#snippet template(args)}
		<section class="card" {@attach args.loading && skeleton({ animation: args.animation })}>
			<header>
				<span class="avatar" aria-hidden="true">EA</span>
				<span>
					<small>Everyday account</small>
					<strong>$12,480.32</strong>
				</span>
			</header>
			<p>Cleared balance across all connected accounts, updated two minutes ago.</p>
			<footer>
				<button type="button">Transfer</button>
				<button type="button">Add funds</button>
			</footer>
		</section>
	{/snippet}
</Story>

<Story name="Promise with placeholders" asChild>
	<div class="stack">
		<button type="button" onclick={() => (request = load())}>Reload</button>
		<ul
			class="card rows"
			{@attach skeleton(request, { expectedCount: 3, placeholderHeight: '3rem' })}
		>
			{#each entries as entry (entry.id)}
				<li>
					<span><strong>{entry.merchant}</strong><small>{entry.when}</small></span>
					<span>{entry.amount}</span>
				</li>
			{/each}
		</ul>
	</div>
</Story>

<style>
	.stack {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
	}

	.card {
		display: grid;
		gap: var(--space-4);
		width: min(26rem, calc(100vw - 3rem));
		margin: 0;
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}

	header,
	footer,
	li {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	header > span:last-child,
	li > span:first-child {
		display: grid;
	}

	.avatar {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: var(--radius-full);
		background: var(--accent-surface);
		color: var(--accent);
		font-weight: 600;
	}

	small {
		color: var(--text-muted);
	}

	strong {
		font-size: 16px;
	}

	p {
		margin: 0;
		color: var(--text-muted);
	}

	.rows {
		gap: var(--space-2);
		list-style: none;
	}

	li {
		justify-content: space-between;
		min-height: 3rem;
	}
</style>
