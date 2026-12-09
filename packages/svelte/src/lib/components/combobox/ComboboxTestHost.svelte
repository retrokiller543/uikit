<script lang="ts">
	import { untrack } from 'svelte';
	import Combobox from './Combobox.svelte';
	import type { ComboboxChange, ComboboxOption } from './types.js';

	type Currency = { code: string };
	type Props = {
		mode?: 'bound' | 'default' | 'custom';
		initial?: string;
		required?: boolean;
		count?: number;
		onvaluechange?: (change: ComboboxChange<string, Currency>) => void;
		onkeydown?: (event: KeyboardEvent) => void;
		onformchange?: (value: string) => void;
	};

	let {
		mode = 'bound',
		initial,
		required = false,
		count = 0,
		onvaluechange,
		onkeydown,
		onformchange
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initial));
	let open = $state<boolean | undefined>();
	let disabled = $state(false);
	let euroDisabled = $state(false);
	let generation = $state(0);
	const base: ComboboxOption<string, Currency>[] = $derived([
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK' } },
		{ value: 'eur', label: 'Euro', disabled: euroDisabled, data: { code: 'EUR' } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD' } },
		{ value: 'nzd', label: 'New Zealand dollar', keywords: ['Kiwi'], data: { code: 'NZD' } },
		{ value: 'nok', label: 'Norwegian krone', data: { code: 'NOK' } },
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP' } }
	]);
	const extra: ComboboxOption<string, Currency>[] = $derived(
		Array.from({ length: count }, (_, index) => ({
			value: `generated-${generation}-${index}`,
			label: `Generated ${generation}.${index}`
		}))
	);
	const options: ComboboxOption<string, Currency>[] = $derived([...base, ...extra]);

	export function regenerate(): void {
		generation += 1;
	}
</script>

<form
	id="combobox-form"
	onchange={(event) => onformchange?.((event.target as HTMLInputElement).value)}
>
	<label for="currency">Currency</label>
	{#if mode === 'default'}
		<Combobox id="currency" name="currency" {options} {required} defaultValue={initial} />
	{:else if mode === 'custom'}
		<Combobox id="currency" name="currency" {options} bind:value>
			{#snippet option(currency, state)}
				<strong data-testid="custom-{currency.value}">{currency.data?.code}</strong>
				{currency.label}{state.selected ? ' (selected)' : ''}
			{/snippet}
		</Combobox>
	{:else}
		<Combobox
			id="currency"
			name="currency"
			class="custom-combobox"
			data-testid="trigger"
			placeholder="Choose a currency"
			{options}
			{required}
			{disabled}
			{onvaluechange}
			{onkeydown}
			bind:value
			bind:open
		/>
	{/if}
	<button type="reset">Reset</button>
</form>

<output data-testid="value">{value ?? 'none'}</output>
<output data-testid="open">{open ? 'open' : 'closed'}</output>
<button type="button" onclick={() => (value = 'usd')}>Set dollar</button>
<button type="button" onclick={() => (open = true)}>Open externally</button>
<button type="button" onclick={() => (disabled = !disabled)}>Toggle disabled</button>
<button type="button" onclick={() => (euroDisabled = true)}>Disable euro</button>
<button type="button" onclick={regenerate}>Regenerate</button>
