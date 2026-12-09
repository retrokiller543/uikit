<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { CheckboxGroup } from '@tosic/uikit-svelte/checkbox-group';

	const { Story } = defineMeta({
		title: 'Components/CheckboxGroup',
		component: CheckboxGroup,
		tags: ['autodocs']
	});

	const channels = [
		{ value: 'email', label: 'Email', description: 'A weekly summary.' },
		{ value: 'sms', label: 'Text message', description: 'Only for security alerts.' },
		{ value: 'push', label: 'Push notification' },
		{ value: 'post', label: 'Post', disabled: true }
	];
</script>

<script lang="ts">
	let selected = $state<readonly string[]>(['email']);
</script>

<Story name="Default" asChild>
	<CheckboxGroup
		legend="Notify me by"
		name="channels"
		options={channels}
		defaultValue={['email']}
	/>
</Story>

<Story name="Bound" asChild>
	<CheckboxGroup
		legend="Notify me by"
		name="bound-channels"
		options={channels}
		bind:value={selected}
	/>
	<p>Selected: {selected.join(', ') || 'none'}</p>
</Story>

<Story name="Required" asChild>
	<form onsubmit={(event) => event.preventDefault()}>
		<CheckboxGroup legend="Notify me by" name="required-channels" options={channels} required />
		<button type="submit">Continue</button>
		<button type="reset">Reset</button>
	</form>
</Story>

<Story name="Custom option" asChild>
	<CheckboxGroup
		legend="Notify me by"
		name="custom-channels"
		options={channels}
		defaultValue={['push']}
	>
		{#snippet option(channel, state)}
			<strong>{channel.label}</strong>
			{#if state.selected}<em>(on)</em>{/if}
		{/snippet}
	</CheckboxGroup>
</Story>

<Story name="Disabled" asChild>
	<CheckboxGroup
		legend="Notify me by"
		name="disabled-channels"
		options={channels}
		defaultValue={['email']}
		disabled
	/>
</Story>
