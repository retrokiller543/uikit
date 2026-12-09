<script lang="ts">
	import RadioGroup from './RadioGroup.svelte';

	type Props = { defaultValue?: string; bound?: boolean };

	let { defaultValue, bound = false }: Props = $props();
	let value = $state<string | undefined>();
	const options = [
		{ value: 'usd', label: 'US dollar' },
		{ value: 'gbp', label: 'Pound' }
	];
</script>

<form id="radio-nested-form">
	<button type="reset">Reset</button>
	{#if bound}
		<RadioGroup legend="Currency" name="currency" {options} bind:value />
	{:else}
		<RadioGroup legend="Currency" name="currency" {options} {defaultValue} />
	{/if}
</form>
