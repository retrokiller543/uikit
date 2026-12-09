<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Card, CardBody, CardFooter, CardHeader } from '@tosic/uikit-svelte/card';

	const { Story } = defineMeta({
		title: 'Components/Card',
		component: Card,
		tags: ['autodocs']
	});
</script>

<Story name="Data-driven" asChild>
	<div class="frame">
		<Card>
			{#snippet header()}<h2>Everyday account</h2>{/snippet}
			{#snippet body()}Available balance: $12,480.32{/snippet}
			{#snippet footer()}<button type="button">View transactions</button>{/snippet}
		</Card>
	</div>
</Story>

<Story name="Manual composition" asChild>
	<div class="frame">
		<Card variant="elevated" size="large">
			<CardHeader><h2>Savings</h2></CardHeader>
			<CardBody>Available balance: $3,200.00</CardBody>
			<CardFooter><button type="button">Transfer</button></CardFooter>
		</Card>
	</div>
</Story>

<Story name="Linked" asChild>
	<div class="frame">
		<Card href="#everyday">
			{#snippet label()}Open Everyday account{/snippet}
			{#snippet header()}<h2>Everyday account</h2>{/snippet}
			{#snippet body()}Available balance: $12,480.32{/snippet}
			{#snippet actions()}<button type="button">More actions</button>{/snippet}
		</Card>
	</div>
</Story>

<style>
	.frame {
		width: 22rem;
	}

	.frame :global(h2) {
		margin: 0;
		font-size: 1rem;
	}
</style>
