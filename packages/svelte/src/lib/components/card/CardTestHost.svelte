<script lang="ts">
	import Card from './Card.svelte';
	import CardBody from './CardBody.svelte';
	import CardFooter from './CardFooter.svelte';
	import CardHeader from './CardHeader.svelte';
	import type { CardSize, CardVariant } from './types.js';

	type Props = {
		mode?: 'focused' | 'composed' | 'linked';
		variant?: CardVariant;
		size?: CardSize;
		onclick?: (event: MouseEvent) => void;
	};

	let { mode = 'focused', variant, size, onclick }: Props = $props();
</script>

{#if mode === 'focused'}
	<Card {variant} {size} role="article" aria-label="Account" class="custom-card">
		{#snippet media()}<img alt="" src="data:," />{/snippet}
		{#snippet header()}<h2>Everyday account</h2>{/snippet}
		{#snippet body()}Available balance{/snippet}
		{#snippet footer()}<button type="button">View transactions</button>{/snippet}
	</Card>
{:else if mode === 'composed'}
	<Card {variant} {size} aria-label="Account">
		<CardHeader class="custom-header">Header</CardHeader>
		<CardBody>Body</CardBody>
		<CardFooter>Footer</CardFooter>
	</Card>
{:else}
	<Card {variant} {size} href="/accounts/everyday" target="_blank" aria-label="Account">
		{#snippet label()}Open Everyday account{/snippet}
		{#snippet body()}Everyday account balance{/snippet}
		{#snippet actions()}<button type="button" {onclick}>More actions</button>{/snippet}
	</Card>
{/if}
