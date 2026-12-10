<script lang="ts">
	import StepFlow from './StepFlow.svelte';

	let { multiple = false }: { multiple?: boolean } = $props();

	const outer = [
		{
			id: 'account',
			label: 'Account',
			content: account,
			validate: () => (multiple ? { message: 'Second flow error' } : true)
		},
		{ id: 'review', label: 'Review', content: review }
	];
	const inner = [{ id: 'inner', label: 'Inner', content: innerStep }];
</script>

{#snippet account()}
	<input aria-label="Outer required" required={!multiple} />
	{#if !multiple}<StepFlow items={inner} aria-label="Nested flow" />{/if}
{/snippet}
{#snippet review()}<p>Review content</p>{/snippet}
{#snippet innerStep()}<input aria-label="Nested required" required />{/snippet}

{#if multiple}
	<StepFlow items={outer} aria-label="First flow" />
	<StepFlow items={outer} aria-label="Second flow" />
{:else}
	<StepFlow items={outer} aria-label="Outer flow" />
{/if}
