<script lang="ts">
	import { untrack } from 'svelte';
	import OptionCard from './OptionCard.svelte';
	import type {
		OptionCardChangeEvent,
		OptionCardSelectionTarget,
		OptionCardType
	} from './types.js';

	type Props = {
		type?: OptionCardType;
		selectionTarget?: OptionCardSelectionTarget;
		set?: boolean;
		pair?: boolean;
		defaultSelected?: boolean;
		bound?: boolean;
		disabled?: boolean;
		withReason?: boolean;
		onchange?: (event: OptionCardChangeEvent) => void;
		onaction?: () => void;
	};

	let {
		type = 'checkbox',
		selectionTarget,
		set = false,
		pair = false,
		defaultSelected = false,
		bound = true,
		disabled = false,
		withReason = false,
		onchange,
		onaction
	}: Props = $props();
	let selected = $state(untrack(() => defaultSelected));
	let isDisabled = $state(untrack(() => disabled));
	let name = $state('plan');
	let first = $state(true);
	let second = $state(false);
</script>

<form id="card-form">
	<button type="reset">Reset</button>
</form>

{#if pair}
	<OptionCard type="radio" name="pair" value="a" bind:selected={first}>
		{#snippet label()}First plan{/snippet}
		{#snippet body()}First{/snippet}
	</OptionCard>
	<OptionCard type="radio" name="pair" value="b" bind:selected={second}>
		{#snippet label()}Second plan{/snippet}
		{#snippet body()}Second{/snippet}
	</OptionCard>
	<output data-testid="pair">{first}/{second}</output>
	<button type="button" onclick={() => (second = true)}>Select second</button>
{:else if set}
	<fieldset>
		<legend>Plan</legend>
		<OptionCard {type} {name} value="monthly" {selectionTarget} {onchange}>
			{#snippet label()}Monthly plan{/snippet}
			{#snippet body()}Pay each month{/snippet}
		</OptionCard>
		<OptionCard {type} {name} value="annual" {selectionTarget} {defaultSelected} {onchange}>
			{#snippet label()}Annual plan{/snippet}
			{#snippet body()}Pay each year{/snippet}
		</OptionCard>
	</fieldset>
{:else if withReason}
	<OptionCard
		{type}
		{name}
		value="annual"
		disabled={isDisabled}
		{selectionTarget}
		aria-describedby="extra"
	>
		{#snippet label()}Annual plan{/snippet}
		{#snippet body()}Pay each year{/snippet}
		{#snippet disabledReason()}Contact sales{/snippet}
	</OptionCard>
	<p id="extra">Extra</p>
{:else if bound}
	<OptionCard
		{type}
		{name}
		value="annual"
		{selectionTarget}
		disabled={isDisabled}
		bind:selected
		{onchange}
		class="custom-card"
		form="card-form"
	>
		{#snippet label()}Annual plan{/snippet}
		{#snippet media()}<img alt="" src="data:," />{/snippet}
		{#snippet header()}<h3>Annual plan</h3>{/snippet}
		{#snippet body()}Pay each year{/snippet}
		{#snippet footer()}Footer copy{/snippet}
		{#snippet actions()}<button type="button" onclick={onaction}>Compare</button>{/snippet}
	</OptionCard>
{:else}
	<OptionCard {type} {name} value="annual" {selectionTarget} {defaultSelected} form="card-form">
		{#snippet label()}Annual plan{/snippet}
		{#snippet body()}Pay each year{/snippet}
	</OptionCard>
{/if}

<output data-testid="state">{selected ? 'selected' : 'unselected'}</output>
<button type="button" onclick={() => (selected = !selected)}>Toggle externally</button>
<button type="button" onclick={() => (isDisabled = !isDisabled)}>Toggle disabled</button>
<button type="button" onclick={() => (name = 'tier')}>Rename</button>
