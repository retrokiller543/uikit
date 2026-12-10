<script lang="ts">
	import Steps from './Steps.svelte';
	import type { StepsItem, StepsStatusLabels } from './types.js';

	let { onselect = () => {} }: { onselect?: (id: string) => void } = $props();

	const statusLabels: StepsStatusLabels = {
		complete: 'Färdig',
		current: 'Pågår',
		upcoming: 'Kommande',
		blocked: 'Blockerad',
		invalid: 'Ogiltig',
		optional: 'Valfri'
	};

	let steps = $state<StepsItem[]>([
		{ id: 'details', label: 'Account details', status: 'complete', selectable: true },
		{ id: 'review', label: 'Review changes', status: 'current' },
		{ id: 'confirm', label: 'Confirm account', status: 'upcoming' }
	]);
</script>

<Steps {steps} {statusLabels} {onselect} aria-label="Account setup" orientation="vertical">
	{#snippet step(current, { index, count, number, statusLabel })}
		<strong
			data-testid="custom-{current.id}"
			data-index={index}
			data-count={count}
			data-number={number}
			data-status-label={statusLabel}
		>
			{current.label}
		</strong>
	{/snippet}
</Steps>

<button type="button" onclick={() => (steps = [...steps].reverse())}>Reverse steps</button>
