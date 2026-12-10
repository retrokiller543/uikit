<script lang="ts">
	import StepFlow from './StepFlow.svelte';

	let { initialStep }: { initialStep?: string } = $props();
	const state = { business: false };
	const items = [
		{ id: 'account', label: 'Account', content: account },
		{
			id: 'company',
			label: 'Company',
			content: company,
			when: (value: typeof state) => value.business
		},
		{ id: 'review', label: 'Review', content: review }
	];
</script>

{#snippet account()}<p>Server account</p>{/snippet}
{#snippet company()}<p>Server company</p>{/snippet}
{#snippet review()}<p>Server review</p>{/snippet}

<StepFlow {state} {items} {initialStep} aria-label="Server setup" />
