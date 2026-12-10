<script lang="ts">
	import { untrack } from 'svelte';
	import Combobox from './Combobox.svelte';
	import type { ComboboxMultipleChange, ComboboxOption, ComboboxSelectedState } from './types.js';

	type Props = {
		mode?: 'bound' | 'default' | 'editable';
		initial?: string[];
		removable?: boolean;
		required?: boolean;
		custom?: boolean;
		onvaluechange?: (change: ComboboxMultipleChange) => void;
		onformchange?: () => void;
		onsubmit?: (entries: [string, FormDataEntryValue][]) => void;
	};

	let {
		mode = 'bound',
		initial,
		removable = false,
		required = false,
		custom = false,
		onvaluechange,
		onformchange,
		onsubmit
	}: Props = $props();
	let value = $state<string[] | undefined>(untrack(() => initial));
	let open = $state<boolean | undefined>();
	let disabled = $state(false);
	let extra = $state<ComboboxOption[]>([]);
	const options: ComboboxOption[] = $derived([
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'] },
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'] },
		{ value: 'nzd', label: 'New Zealand dollar', keywords: ['Kiwi'] },
		{ value: 'gbp', label: 'Pound', disabled: true },
		...extra
	]);
</script>

{#snippet code(option: ComboboxOption, state: ComboboxSelectedState)}
	<strong data-testid="tag-{option.value}">{option.value.toUpperCase()}</strong>
	{state.removable ? 'removable' : 'fixed'}
{/snippet}

<form
	id="combobox-form"
	onsubmit={(event) => {
		event.preventDefault();
		onsubmit?.([...new FormData(event.currentTarget).entries()]);
	}}
	onchange={() => onformchange?.()}
>
	<label for="currencies">Currencies</label>
	{#if mode === 'default'}
		<Combobox id="currencies" name="currencies" multiple {options} defaultValue={initial} />
	{:else if mode === 'editable'}
		<Combobox
			id="currencies"
			name="currencies"
			multiple
			editable
			placeholder="Search currencies"
			{options}
			{required}
			{disabled}
			{removable}
			onvaluechange={(change) => onvaluechange?.(change)}
			bind:value
			bind:open
		/>
	{:else}
		<Combobox
			id="currencies"
			name="currencies"
			multiple
			class="custom-combobox"
			placeholder="Choose currencies"
			selected={custom ? code : undefined}
			{options}
			{required}
			{disabled}
			{removable}
			onvaluechange={(change) => onvaluechange?.(change)}
			bind:value
			bind:open
		/>
	{/if}
	<button type="submit">Submit</button>
	<button type="reset">Reset</button>
</form>

<output data-testid="value">{value === undefined ? 'none' : value.join(',') || 'empty'}</output>
<output data-testid="open">{open ? 'open' : 'closed'}</output>
<button type="button" onclick={() => (value = ['usd', 'sek'])}>Set two</button>
<button type="button" onclick={() => (disabled = !disabled)}>Toggle disabled</button>
<button type="button" onclick={() => (extra = [{ value: 'nok', label: 'Norwegian krone' }])}>
	Add krone
</button>
