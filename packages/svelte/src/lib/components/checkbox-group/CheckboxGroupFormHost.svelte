<script lang="ts">
	import CheckboxGroup from './CheckboxGroup.svelte';

	type Props = { defaultValue?: readonly string[]; bound?: boolean; required?: boolean };

	let { defaultValue, bound = false, required = false }: Props = $props();
	let value = $state<readonly string[] | undefined>();
	const options = [
		{ value: 'email', label: 'Email' },
		{ value: 'push', label: 'Push' }
	];
</script>

<form id="checkbox-nested-form">
	<button type="reset">Reset</button>
	{#if bound}
		<CheckboxGroup legend="Notify me by" name="channels" {options} {required} bind:value />
	{:else}
		<CheckboxGroup legend="Notify me by" name="channels" {options} {required} {defaultValue} />
	{/if}
</form>
