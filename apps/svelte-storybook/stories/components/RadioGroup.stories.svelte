<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { RadioGroup } from '@tosic/uikit-svelte/radio-group';

	const { Story } = defineMeta({
		title: 'Components/RadioGroup',
		component: RadioGroup,
		tags: ['autodocs']
	});

	const plans = [
		{ value: 'free', label: 'Free', description: 'One project, community support.' },
		{ value: 'team', label: 'Team', description: 'Unlimited projects and shared workspaces.' },
		{ value: 'enterprise', label: 'Enterprise', disabled: true }
	];
</script>

<script lang="ts">
	let plan = $state<string | undefined>('team');
</script>

<Story name="Default" asChild>
	<RadioGroup legend="Plan" name="plan" options={plans} defaultValue="free" />
</Story>

<Story name="Bound" asChild>
	<RadioGroup legend="Plan" name="bound-plan" options={plans} bind:value={plan} />
	<p>Selected: {plan ?? 'none'}</p>
</Story>

<Story name="Required" asChild>
	<form onsubmit={(event) => event.preventDefault()}>
		<RadioGroup legend="Plan" name="required-plan" options={plans} required />
		<button type="submit">Continue</button>
		<button type="reset">Reset</button>
	</form>
</Story>

<Story name="Custom option" asChild>
	<RadioGroup legend="Plan" name="custom-plan" options={plans} defaultValue="free">
		{#snippet option(plan, state)}
			<strong>{plan.label}</strong>
			{#if state.selected}<em>(current)</em>{/if}
		{/snippet}
	</RadioGroup>
</Story>

<Story name="Disabled" asChild>
	<RadioGroup legend="Plan" name="disabled-plan" options={plans} defaultValue="team" disabled />
</Story>
