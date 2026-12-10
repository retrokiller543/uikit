<script lang="ts">
	import { untrack } from 'svelte';
	import Combobox from './Combobox.svelte';
	import type {
		ComboboxChange,
		ComboboxClear,
		ComboboxCustomChange,
		ComboboxOption
	} from './types.js';

	type Props = {
		custom?: boolean;
		initial?: string;
		required?: boolean;
		filter?: (option: ComboboxOption, query: string) => boolean;
		onvaluechange?: (change: ComboboxChange) => void;
		oncustomchange?: (change: ComboboxCustomChange) => void;
		onclear?: (clear: ComboboxClear) => void;
		onformchange?: (value: string) => void;
		onsubmit?: (entries: [string, FormDataEntryValue][]) => void;
	};

	let {
		custom = false,
		initial,
		required = false,
		filter,
		onvaluechange,
		oncustomchange,
		onclear,
		onformchange,
		onsubmit
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initial));
	let open = $state<boolean | undefined>();
	let disabled = $state(false);
	let extra = $state<ComboboxOption[]>([]);
	const options: ComboboxOption[] = $derived([
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK', 'Kronor'] },
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'] },
		{ value: 'nzd', label: 'New Zealand dollar', keywords: ['Kiwi'] },
		{ value: 'gbp', label: 'Pound', disabled: true },
		...extra
	]);
</script>

<form
	id="combobox-form"
	onsubmit={(event) => {
		event.preventDefault();
		onsubmit?.([...new FormData(event.currentTarget).entries()]);
	}}
	onchange={(event) => onformchange?.((event.target as HTMLInputElement).value)}
>
	<label for="currency">Currency</label>
	{#if custom}
		<Combobox
			id="currency"
			name="currency"
			editable
			allowCustomValue
			placeholder="Type a currency"
			{options}
			{required}
			{disabled}
			{filter}
			{oncustomchange}
			bind:value
			bind:open
		/>
	{:else}
		<Combobox
			id="currency"
			name="currency"
			editable
			class="custom-combobox"
			placeholder="Type a currency"
			{options}
			{required}
			{disabled}
			{filter}
			{onvaluechange}
			{onclear}
			bind:value
			bind:open
		/>
	{/if}
	<button type="submit">Submit</button>
	<button type="reset">Reset</button>
</form>

<output data-testid="value">{value ?? 'none'}</output>
<output data-testid="open">{open ? 'open' : 'closed'}</output>
<button type="button" onclick={() => (value = 'usd')}>Set dollar</button>
<button type="button" onclick={() => (disabled = !disabled)}>Toggle disabled</button>
<button type="button" onclick={() => (extra = [{ value: 'nok', label: 'Norwegian krone' }])}>
	Add krone
</button>
<button type="button" onclick={() => (extra = [])}>Remove krone</button>
