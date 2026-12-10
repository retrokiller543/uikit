<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const { Story } = defineMeta({
		title: 'Components/Combobox',
		component: Combobox,
		tags: ['autodocs']
	});

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
	const countries = Array.from({ length: 60 }, (_, index) => ({
		value: `country-${index + 1}`,
		label: `Country ${index + 1}`
	}));
</script>

<script lang="ts">
	let currency = $state<string | undefined>('eur');
	let editableCurrency = $state<string | undefined>('eur');
	let custom = $state<string | undefined>();
	let customEvents = $state<string[]>([]);
	let events = $state<string[]>([]);
	let submitted = $state('');
	let picked = $state<string[]>(['eur', 'usd']);
	let multipleEvents = $state<string[]>([]);
</script>

<Story name="Bound" asChild>
	<div class="width">
		<label for="bound-currency">Currency</label>
		<Combobox
			id="bound-currency"
			name="currency"
			placeholder="Choose a currency"
			options={currencies}
			bind:value={currency}
		/>
		<p>value: {currency ?? 'none'}</p>
	</div>
</Story>

<Story name="Option snippet" asChild>
	<div class="width">
		<label for="templated-currency">Currency</label>
		<Combobox id="templated-currency" options={currencies} defaultValue="sek">
			{#snippet option(entry, state)}
				<span class="grow">{entry.label}</span>
				<small>{entry.data?.code} · {entry.data?.rate}</small>
				<span aria-hidden="true" class="check">{state.selected ? '✓' : ''}</span>
			{/snippet}
		</Combobox>
	</div>
</Story>

<Story name="Change callback" asChild>
	<div class="width">
		<label for="callback-currency">Currency</label>
		<Combobox
			id="callback-currency"
			placeholder="Choose a currency"
			options={currencies}
			onvaluechange={({ value, previousValue, option, source }) =>
				(events = [
					`${source}: ${previousValue ?? 'none'} -> ${value} (${option.data?.code})`,
					...events
				])}
		/>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Required in a form" asChild>
	<form
		class="width"
		onsubmit={(event) => {
			event.preventDefault();
			submitted = new FormData(event.currentTarget).get('currency')?.toString() ?? '';
		}}
	>
		<label for="required-currency">Currency</label>
		<Combobox
			id="required-currency"
			name="currency"
			placeholder="Choose a currency"
			options={currencies}
			required
		/>
		<div class="row">
			<button type="submit">Submit</button>
			<button type="reset">Reset</button>
		</div>
		<p>submitted: {submitted || 'nothing yet'}</p>
	</form>
</Story>

<Story name="Editable" asChild>
	<div class="width">
		<label for="editable-currency">Currency</label>
		<Combobox
			id="editable-currency"
			name="currency"
			editable
			placeholder="Type a currency or code"
			options={currencies}
			bind:value={editableCurrency}
		/>
		<p>value: {editableCurrency ?? 'none'}</p>
	</div>
</Story>

<Story name="Custom value" asChild>
	<div class="width">
		<label for="custom-currency">Currency</label>
		<Combobox
			id="custom-currency"
			editable
			allowCustomValue
			placeholder="Type or pick a currency"
			options={currencies}
			bind:value={custom}
			oncustomchange={({ value, option, source }) =>
				(customEvents = [
					`${source}: ${value ?? 'none'} (${option?.label ?? 'typed'})`,
					...customEvents
				])}
		/>
		<p>value: {custom ?? 'none'}</p>
		<ul>
			{#each customEvents as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Custom filter" asChild>
	<div class="width">
		<label for="filtered-country">Country</label>
		<Combobox
			id="filtered-country"
			editable
			placeholder="Type the start of a name"
			options={countries}
			filter={(entry, query) => entry.label.toLowerCase().startsWith(query.trim().toLowerCase())}
		/>
	</div>
</Story>

<Story name="Multiple" asChild>
	<div class="width">
		<label for="multiple-currencies">Currencies</label>
		<Combobox
			id="multiple-currencies"
			name="currencies"
			multiple
			placeholder="Choose currencies"
			options={currencies}
			bind:value={picked}
			onvaluechange={({ option, selected, source }) =>
				(multipleEvents = [
					`${source}: ${selected ? 'added' : 'removed'} ${option.label}`,
					...multipleEvents
				])}
		/>
		<p>value: {picked.join(', ') || 'none'}</p>
		<ul>
			{#each multipleEvents as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Multiple searchable" asChild>
	<div class="width">
		<label for="searchable-countries">Countries</label>
		<Combobox
			id="searchable-countries"
			name="countries"
			multiple
			editable
			removable
			placeholder="Search countries"
			options={countries}
			defaultValue={['country-3', 'country-14']}
		/>
	</div>
</Story>

<Story name="Removable values" asChild>
	<div class="width">
		<label for="removable-currencies">Currencies</label>
		<Combobox
			id="removable-currencies"
			multiple
			removable
			placeholder="Choose currencies"
			options={currencies}
			defaultValue={['sek', 'nzd', 'gbp']}
			removeLabel={(entry) => `Remove ${entry.data?.code ?? entry.label}`}
		>
			{#snippet selected(entry)}
				<abbr title={entry.label}>{entry.data?.code}</abbr>
			{/snippet}
		</Combobox>
	</div>
</Story>

<Story name="Many options" asChild>
	<div class="width">
		<label for="many-countries">Country</label>
		<Combobox
			id="many-countries"
			placeholder="Choose a country"
			options={countries}
			defaultValue="country-42"
		/>
	</div>
</Story>

<Story name="Disabled" asChild>
	<div class="width">
		<label for="disabled-currency">Currency</label>
		<Combobox id="disabled-currency" options={currencies} defaultValue="sek" disabled />
	</div>
</Story>

<style>
	.width {
		display: grid;
		gap: var(--space-2);
		width: 20rem;
	}

	.row {
		display: flex;
		gap: var(--space-2);
	}

	.grow {
		flex: 1;
	}

	.check {
		inline-size: 1em;
	}

	p,
	ul {
		margin: 0;
	}
</style>
