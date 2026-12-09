<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Select } from '@tosic/uikit-svelte/select';

	const { Story } = defineMeta({
		title: 'Components/Select',
		component: Select,
		tags: ['autodocs']
	});

	const currencies = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' },
		{ value: 'usd', label: 'US dollar' },
		{ value: 'gbp', label: 'Pound', disabled: true }
	];
	const regions = [
		{
			label: 'Nordic',
			options: [
				{ value: 'sek', label: 'Swedish krona' },
				{ value: 'nok', label: 'Norwegian krone' }
			]
		},
		{
			label: 'Elsewhere',
			options: [
				{ value: 'eur', label: 'Euro' },
				{ value: 'usd', label: 'US dollar' }
			]
		}
	];
</script>

<script lang="ts">
	let currency = $state<string | undefined>('eur');
	let submitted = $state('');
</script>

<Story name="Bound" asChild>
	<div class="width">
		<label for="bound-currency">Currency</label>
		<Select id="bound-currency" name="currency" options={currencies} bind:value={currency} />
		<p>value: {currency ?? 'none'}</p>
	</div>
</Story>

<Story name="Option groups" asChild>
	<div class="width">
		<label for="grouped-currency">Currency</label>
		<Select id="grouped-currency" name="currency" options={regions} defaultValue="nok" />
	</div>
</Story>

<Story name="Placeholder and required" asChild>
	<form
		class="width"
		onsubmit={(event) => {
			event.preventDefault();
			submitted = new FormData(event.currentTarget).get('currency')?.toString() ?? '';
		}}
	>
		<label for="required-currency">Currency</label>
		<Select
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

<Story name="Disabled" asChild>
	<div class="width">
		<label for="disabled-currency">Currency</label>
		<Select id="disabled-currency" options={currencies} defaultValue="sek" disabled />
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

	p {
		margin: 0;
	}
</style>
