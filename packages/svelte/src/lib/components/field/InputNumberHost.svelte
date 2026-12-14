<script lang="ts">
	import Input from './Input.svelte';

	let { initial = 7 }: { initial?: number } = $props();
	let value = $state<number | undefined>(undefined);

	$effect.pre(() => {
		value = initial;
	});
</script>

<Input type="number" step="any" aria-label="Amount" bind:value />
<button type="button" onclick={() => (value = 3)}>Set three</button>
<button type="button" onclick={() => (value = 0)}>Set zero</button>
<button type="button" onclick={() => (value = undefined)}>Clear</button>
<output data-testid="value">{String(value)}</output>
