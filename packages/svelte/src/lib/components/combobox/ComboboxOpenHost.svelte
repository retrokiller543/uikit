<script lang="ts">
	import Combobox from './Combobox.svelte';

	let { editable = false, multiple = false }: { editable?: boolean; multiple?: boolean } = $props();
	const options = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' }
	];
	let open = $state(true);
</script>

<label for="c">Currency</label>
{#if multiple}
	<Combobox id="c" multiple {options} value={['eur']} bind:open />
{:else if editable}
	<Combobox id="c" editable {options} value="eur" bind:open />
{:else}
	<Combobox id="c" {options} value="eur" bind:open />
{/if}
