<script lang="ts">
	import Input from './Input.svelte';

	let {
		type,
		asString = false,
		defaultValue
	}: { type: 'number' | 'range' | 'text'; asString?: boolean; defaultValue?: number } = $props();
	let value = $state<number | string | undefined>(undefined);
</script>

<form>
	<Input
		{type}
		{defaultValue}
		step="any"
		aria-label="Field"
		bind:value={
			() => (asString && value !== undefined ? String(value) : value), (next) => (value = next)
		}
	/>
	<button type="reset">Reset</button>
</form>
<button type="button" onclick={() => (value = 0)}>Set zero</button>
<button type="button" onclick={() => (value = 4)}>Set four</button>
<button type="button" onclick={() => (value = undefined)}>Clear</button>
<output data-testid="value">{String(value)}</output>
<output data-testid="kind">{typeof value}</output>
