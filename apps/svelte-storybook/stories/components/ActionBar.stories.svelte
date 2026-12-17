<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { ActionBar } from '@tosic/uikit-svelte/action-bar';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const { Story } = defineMeta({
		title: 'Components/ActionBar',
		component: ActionBar,
		tags: ['autodocs']
	});

	const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `Row ${index + 1}` }));
	const actions = [
		{ id: 'archive', label: 'Archive' },
		{ id: 'move', label: 'Move' },
		{ id: 'delete', label: 'Delete' }
	];
</script>

<script lang="ts">
	let visible = $state(true);
	let keepSpace = $state(true);
	let selected = $state(0);
	let overlayHost = $state<HTMLElement | null>(null);
	let selectionHost = $state<HTMLElement | null>(null);
	let keepHost = $state<HTMLElement | null>(null);
</script>

<Story name="Sticky" asChild>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroller" role="region" aria-label="Rows" tabindex="0">
		{#each rows as row (row.id)}<p>{row.name}</p>{/each}
		<ActionBar aria-label="Row actions" placement="sticky">
			<Toolbar aria-label="Row actions" items={actions} />
		</ActionBar>
	</div>
</Story>

<Story name="Overlay" asChild>
	<div class="wrapper">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div bind:this={overlayHost} class="scroller" role="region" aria-label="Rows" tabindex="0">
			{#each rows as row (row.id)}<p>{row.name}</p>{/each}
		</div>
		<ActionBar aria-label="Row actions" placement="overlay" host={overlayHost}>
			<Toolbar aria-label="Row actions" items={actions} />
		</ActionBar>
	</div>
</Story>

<Story name="Shown on selection" asChild>
	<div class="frame">
		<button type="button" onclick={() => (selected = selected === 0 ? 3 : 0)}>
			{selected === 0 ? 'Select rows' : 'Clear selection'}
		</button>
		<div class="wrapper">
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div bind:this={selectionHost} class="scroller" role="region" aria-label="Rows" tabindex="0">
				{#each rows as row (row.id)}<p>{row.name}</p>{/each}
			</div>
			<ActionBar
				aria-label="Selection actions"
				placement="overlay"
				host={selectionHost}
				visible={selected > 0}
			>
				<span>{selected} selected</span>
				<Toolbar aria-label="Selection" items={actions} />
			</ActionBar>
		</div>
	</div>
</Story>

<Story name="Keep space" asChild>
	<div class="frame">
		<button type="button" onclick={() => (visible = !visible)}>
			{visible ? 'Hide the bar' : 'Show the bar'}
		</button>
		<label><input type="checkbox" bind:checked={keepSpace} /> Keep its space</label>
		<div class="wrapper">
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div bind:this={keepHost} class="scroller" role="region" aria-label="Rows" tabindex="0">
				{#each rows as row (row.id)}<p>{row.name}</p>{/each}
			</div>
			<ActionBar aria-label="Row actions" placement="overlay" host={keepHost} {visible} {keepSpace}>
				<Toolbar aria-label="Row actions" items={actions} />
			</ActionBar>
		</div>
	</div>
</Story>

<style>
	.frame,
	.wrapper {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		width: min(560px, 90vw);
	}

	.wrapper {
		gap: 0;
	}

	.scroller {
		block-size: 16rem;
		overflow: auto;
		border: 1px solid var(--border);
	}

	.scroller p {
		margin: 0;
		padding: 0.5rem 1rem;
	}
</style>
