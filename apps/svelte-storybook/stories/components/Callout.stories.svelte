<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Callout } from '@tosic/uikit-svelte/callout';

	const { Story } = defineMeta({
		title: 'Components/Callout',
		component: Callout,
		tags: ['autodocs']
	});
</script>

<Story name="Passive" asChild>
	<Callout variant="info">The opening balance was updated.</Callout>
</Story>

<Story name="Variants" asChild>
	<div class="stack">
		<Callout>Neutral note.</Callout>
		<Callout variant="info">Info note.</Callout>
		<Callout variant="success">Success note.</Callout>
		<Callout variant="warning">Warning note.</Callout>
		<Callout variant="danger">Danger note.</Callout>
	</div>
</Story>

<Story name="Announced with icon" asChild>
	<Callout variant="success" announcement="polite">
		{#snippet icon()}
			<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
				<path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" />
			</svg>
		{/snippet}
		Statement imported successfully.
	</Callout>
</Story>

<style>
	.stack {
		display: grid;
		justify-items: start;
		gap: var(--space-2);
	}
</style>
