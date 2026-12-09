<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/Sortable',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						"`createSortable` registers a zone, stable item ids and optional handles, and reorders by pointer or keyboard (Space or Enter picks up, arrows move, Escape cancels). The application owns the order: `createOrderController` hands it each move. Motion is the theme's: the kit exposes `--ui-sortable-x`/`--ui-sortable-y` and `data-ui-sortable-*` state."
				}
			}
		}
	});
</script>

<script lang="ts">
	import { createOrderController, createSortable } from '@tosic/uikit-svelte/attachments';

	type Task = { id: string; title: string; detail: string };

	let tasks = $state<Task[]>([
		{ id: 'capture', title: 'Capture receipts', detail: 'Collect supporting documents' },
		{ id: 'match', title: 'Match entries', detail: 'Reconcile imported transactions' },
		{ id: 'review', title: 'Review report', detail: 'Resolve outstanding differences' },
		{ id: 'close', title: 'Close the month', detail: 'Lock the period for edits' }
	]);
	let tiles = $state(['Rent', 'Food', 'Travel', 'Health', 'Gifts', 'Savings', 'Fun', 'Tax']);
	let inspected = $state('Nothing inspected');

	const taskOrder = createOrderController({
		items: () => tasks.map((task) => task.id),
		move: ({ activeId, toIndex }) => {
			const moved = tasks.find((task) => task.id === activeId);
			if (!moved) return;
			const next = tasks.filter((task) => task !== moved);
			next.splice(toIndex, 0, moved);
			tasks = next;
		}
	});
	const sortable = createSortable({
		order: taskOrder,
		label: (id) => tasks.find((task) => task.id === id)?.title ?? id
	});

	const tileOrder = createOrderController({
		items: () => tiles,
		move: ({ activeId, toIndex }) => {
			const next = tiles.filter((tile) => tile !== activeId);
			next.splice(toIndex, 0, activeId);
			tiles = next;
		}
	});
	const grid = createSortable({ order: tileOrder, orientation: 'horizontal', layout: 'wrapped' });
</script>

<Story name="Handle" asChild>
	<ol class="list" {@attach sortable.zone}>
		{#each tasks as task, index (task.id)}
			<li class="card" {@attach sortable.item(task.id)}>
				<button
					class="grip"
					type="button"
					aria-label={`Reorder ${task.title}`}
					{@attach sortable.handle(task.id)}
				>
					⠿
				</button>
				<span class="text">
					<strong>{task.title}</strong>
					<small>{task.detail}</small>
				</span>
				<span class="moves">
					<button
						type="button"
						aria-label={`Move ${task.title} up`}
						disabled={index === 0}
						onclick={() => sortable.move(task.id, -1)}
					>
						↑
					</button>
					<button
						type="button"
						aria-label={`Move ${task.title} down`}
						disabled={index === tasks.length - 1}
						onclick={() => sortable.move(task.id, 1)}
					>
						↓
					</button>
				</span>
			</li>
		{/each}
	</ol>
</Story>

<Story name="Whole item" asChild>
	<div class="example">
		<ol class="list" {@attach sortable.zone}>
			{#each tasks as task, index (task.id)}
				<li class="card" {@attach sortable.item(task.id)}>
					<span class="index">{index + 1}</span>
					<span class="text">
						<strong>{task.title}</strong>
						<small>{task.detail}</small>
					</span>
					<button type="button" onclick={() => (inspected = `Inspected ${task.title}`)}>
						Inspect
					</button>
				</li>
			{/each}
		</ol>
		<output>{inspected}</output>
	</div>
</Story>

<Story name="Wrapped grid" asChild>
	<ul class="grid" {@attach grid.zone}>
		{#each tiles as tile (tile)}
			<li class="tile" {@attach grid.item(tile)}>{tile}</li>
		{/each}
	</ul>
</Story>

<style>
	.example {
		display: grid;
		gap: var(--space-3);
	}

	.list,
	.grid {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.list {
		display: grid;
		gap: var(--space-2);
		width: min(30rem, calc(100vw - 3rem));
	}

	.card {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
		user-select: none;
	}

	.grip {
		min-height: 32px;
		padding: 0 var(--space-2);
		border-color: transparent;
		color: var(--text-subtle);
	}

	.text {
		display: grid;
		gap: 2px;
	}

	.text small,
	.index,
	output {
		color: var(--text-muted);
	}

	.moves {
		display: flex;
		gap: var(--space-1);
	}

	.moves button {
		width: 32px;
		min-height: 32px;
		padding: 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(4, 6rem);
		gap: var(--space-2);
	}

	.tile {
		display: grid;
		place-items: center;
		height: 4rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface-raised);
		font-weight: 500;
		user-select: none;
	}
</style>
