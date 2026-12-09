<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/OrderController',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`createOrderController` turns moves by stable id into reorder intents and hands each one to the application, which may apply it locally or asynchronously; `pending` is true until it settles. It needs no dragging, so plain buttons can drive it.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { createOrderController } from '@tosic/uikit-svelte/attachments';

	type Account = { id: string; label: string };

	let accounts = $state<Account[]>([
		{ id: 'household', label: 'Household' },
		{ id: 'savings', label: 'Savings' },
		{ id: 'travel', label: 'Travel' }
	]);
	let lastIntent = $state('No moves yet');

	const order = createOrderController({
		items: () => accounts.map((account) => account.id),
		move: async (intent) => {
			// Stands in for a server round trip, so `pending` is visible.
			await new Promise((resolve) => setTimeout(resolve, 300));
			const moved = accounts.find((account) => account.id === intent.activeId);
			if (!moved) return;
			const next = accounts.filter((account) => account !== moved);
			next.splice(intent.toIndex, 0, moved);
			accounts = next;
			lastIntent = `${intent.activeId}: ${intent.fromIndex} → ${intent.toIndex}`;
		}
	});
</script>

<Story name="Move buttons" asChild>
	<div class="example" aria-busy={order.pending}>
		<ol>
			{#each accounts as account, index (account.id)}
				<li>
					<strong>{account.label}</strong>
					<button
						type="button"
						disabled={index === 0 || order.pending}
						onclick={() => order.move(account.id, index - 1)}
					>
						Move up
					</button>
					<button
						type="button"
						disabled={index === accounts.length - 1 || order.pending}
						onclick={() => order.move(account.id, index + 1)}
					>
						Move down
					</button>
				</li>
			{/each}
		</ol>
		<output>{order.pending ? 'Saving…' : lastIntent}</output>
	</div>
</Story>

<style>
	.example {
		display: grid;
		gap: var(--space-3);
	}

	ol {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 8rem auto auto;
		align-items: center;
		gap: var(--space-2);
	}

	output {
		color: var(--text-muted);
	}
</style>
