<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { OptionCard } from '@tosic/uikit-svelte/option-card';

	const { Story } = defineMeta({
		title: 'Components/OptionCard',
		component: OptionCard,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let newsletter = $state(true);
</script>

<Story name="Radio set" asChild>
	<fieldset class="set">
		<legend>Billing plan</legend>
		<OptionCard type="radio" name="plan" value="monthly">
			{#snippet label()}Monthly plan{/snippet}
			{#snippet header()}<h3>Monthly plan</h3>{/snippet}
			{#snippet body()}$12 a month, cancel any time.{/snippet}
		</OptionCard>
		<OptionCard type="radio" name="plan" value="annual" defaultSelected>
			{#snippet label()}Annual plan{/snippet}
			{#snippet header()}<h3>Annual plan</h3>{/snippet}
			{#snippet body()}$120 a year, two months free.{/snippet}
			{#snippet actions()}<a href="#compare">Compare plans</a>{/snippet}
		</OptionCard>
	</fieldset>
</Story>

<Story name="Checkbox with a dedicated control" asChild>
	<div class="frame">
		<OptionCard type="checkbox" name="extras" value="insurance" selectionTarget="control">
			{#snippet label()}Travel insurance{/snippet}
			{#snippet header()}<h3>Travel insurance</h3>{/snippet}
			{#snippet body()}Covers cancellations and lost luggage.{/snippet}
			{#snippet actions()}<button type="button">Read the terms</button>{/snippet}
		</OptionCard>
	</div>
</Story>

<Story name="Bound" asChild>
	<div class="frame">
		<OptionCard type="checkbox" name="newsletter" bind:selected={newsletter}>
			{#snippet label()}Weekly newsletter{/snippet}
			{#snippet header()}<h3>Weekly newsletter</h3>{/snippet}
			{#snippet body()}A short digest every Monday.{/snippet}
		</OptionCard>
		<p>selected: {newsletter}</p>
	</div>
</Story>

<Story name="Disabled with a reason" asChild>
	<div class="frame">
		<OptionCard type="radio" name="tier" value="enterprise" disabled>
			{#snippet label()}Enterprise plan{/snippet}
			{#snippet header()}<h3>Enterprise plan</h3>{/snippet}
			{#snippet body()}Single sign-on and audit logs.{/snippet}
			{#snippet disabledReason()}Contact sales to enable this plan.{/snippet}
		</OptionCard>
	</div>
</Story>

<style>
	.frame,
	.set {
		width: 22rem;
	}

	.set {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.frame :global(h3),
	.set :global(h3) {
		margin: 0;
		font-size: 1rem;
	}
</style>
