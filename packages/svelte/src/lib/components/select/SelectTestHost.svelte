<script lang="ts">
	import { untrack } from 'svelte';
	import Select from './Select.svelte';
	import type { SelectOption, SelectOptionGroup } from './types.js';

	type Props = {
		mode?: 'bound' | 'default';
		initial?: string;
		placeholder?: string;
		required?: boolean;
		onchange?: (value: string) => void;
	};

	let { mode = 'bound', initial, placeholder, required = false, onchange }: Props = $props();
	let value = $state<string | undefined>(untrack(() => initial));
	let withYen = $state(false);
	const options: (SelectOption | SelectOptionGroup)[] = $derived([
		{ value: 'sek', label: 'Swedish krona' },
		{
			label: 'Euro area',
			options: [
				{ value: 'eur', label: 'Euro' },
				{ value: 'old', label: 'Mark', disabled: true }
			]
		},
		...(withYen ? [{ value: 'jpy', label: 'Yen' }] : [])
	]);
</script>

<form id="select-form">
	<label for="currency">Currency</label>
	{#if mode === 'bound'}
		<Select
			id="currency"
			name="currency"
			class="custom-select"
			data-testid="select"
			{options}
			{placeholder}
			{required}
			bind:value
			onchange={(event) => onchange?.(event.currentTarget.value)}
		/>
	{:else}
		<Select
			id="currency"
			name="currency"
			{options}
			{placeholder}
			{required}
			defaultValue={initial}
		/>
	{/if}
	<button type="reset">Reset</button>
</form>

<output data-testid="value">{value ?? 'none'}</output>
<button type="button" onclick={() => (value = 'eur')}>Set euro</button>
<button type="button" onclick={() => (value = undefined)}>Clear</button>
<button type="button" onclick={() => (withYen = true)}>Add yen</button>
