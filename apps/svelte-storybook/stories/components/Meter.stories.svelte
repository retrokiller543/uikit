<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Meter } from '@tosic/uikit-svelte/meter';

	const { Story } = defineMeta({
		title: 'Components/Meter',
		component: Meter,
		tags: ['autodocs']
	});
</script>

<Story name="Default" asChild>
	<Meter aria-label="Monthly budget used" value={72} min={0} max={100} />
</Story>

<Story name="Thresholds" asChild>
	<div class="stack">
		<Meter aria-label="Comfortable" value={30} min={0} max={100} low={40} high={85} optimum={10} />
		<Meter
			aria-label="Approaching the limit"
			value={70}
			min={0}
			max={100}
			low={40}
			high={85}
			optimum={10}
		/>
		<Meter aria-label="Over budget" value={95} min={0} max={100} low={40} high={85} optimum={10} />
	</div>
</Story>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		width: 20rem;
	}
</style>
