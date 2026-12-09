<script lang="ts">
	import Combobox from './Combobox.svelte';

	let { within }: { within: 'dialog' | 'popover' } = $props();
	const options = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' }
	];
	let value = $state<string | undefined>();
</script>

{#if within === 'dialog'}
	<dialog data-testid="parent">
		<label for="currency">Currency</label>
		<Combobox id="currency" {options} bind:value />
	</dialog>
{:else}
	<div data-testid="parent" id="parent" popover="auto">
		<label for="currency">Currency</label>
		<Combobox id="currency" {options} bind:value />
	</div>
{/if}
