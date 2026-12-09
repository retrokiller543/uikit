<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Toggle } from '@tosic/uikit-svelte/toggle';

	const { Story } = defineMeta({
		title: 'Components/Toggle',
		component: Toggle,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let pinned = $state(false);
	let events = $state<string[]>([]);
</script>

<Story name="Bound" asChild>
	<div class="column">
		<Toggle bind:pressed={pinned}>
			{#snippet children()}Pin panel{/snippet}
		</Toggle>
		<p>pressed: {pinned}</p>
	</div>
</Story>

<Story name="Initially pressed" asChild>
	<Toggle defaultPressed>
		{#snippet children()}Bold{/snippet}
	</Toggle>
</Story>

<Story name="Change source" asChild>
	<div class="column">
		<Toggle
			onpressedchange={({ pressed, source }) => (events = [`${source}: ${pressed}`, ...events])}
		>
			{#snippet children(state)}Show formatting{/snippet}
		</Toggle>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Disabled" asChild>
	<Toggle disabled>
		{#snippet children()}Unavailable{/snippet}
	</Toggle>
</Story>

<style>
	.column {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	p,
	ul {
		margin: 0;
	}
</style>
