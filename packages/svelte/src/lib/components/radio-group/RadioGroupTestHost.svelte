<script lang="ts">
	import { untrack } from 'svelte';
	import RadioGroup from './RadioGroup.svelte';
	import type { RadioGroupChangeEvent, RadioGroupOption } from './types.js';

	type Props = {
		initial?: string;
		required?: boolean;
		disabled?: boolean;
		custom?: boolean;
		onvaluechange?: (value: string, event: RadioGroupChangeEvent) => void;
	};

	type Currency = RadioGroupOption & { symbol: string };

	let {
		initial,
		required = false,
		disabled = false,
		custom = false,
		onvaluechange
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initial));
	let eurDisabled = $state(false);
	const options: Currency[] = $derived([
		{ value: 'usd', label: 'US dollar', description: 'Settles today', symbol: '$' },
		{ value: 'eur', label: 'Euro', disabled: eurDisabled, symbol: '€' },
		{ value: 'gbp', label: 'Pound', symbol: '£' }
	]);
</script>

<form id="radio-form">
	<button type="reset">Reset</button>
</form>

{#if custom}
	<RadioGroup
		legend="Currency"
		name="currency"
		form="radio-form"
		{options}
		bind:value
		{onvaluechange}
	>
		{#snippet option(currency, state)}
			<strong data-testid="custom-{currency.value}">
				{currency.symbol}
				{currency.label}{state.selected ? ' (selected)' : ''}
			</strong>
		{/snippet}
	</RadioGroup>
{:else}
	<RadioGroup
		legend="Currency"
		name="currency"
		{options}
		bind:value
		{required}
		{disabled}
		form="radio-form"
		{onvaluechange}
		data-testid="group"
		class="custom-group"
	/>
{/if}

<output data-testid="value">{value ?? 'none'}</output>
<button type="button" onclick={() => (value = 'gbp')}>Select pound externally</button>
<button type="button" onclick={() => (eurDisabled = true)}>Disable euro</button>
