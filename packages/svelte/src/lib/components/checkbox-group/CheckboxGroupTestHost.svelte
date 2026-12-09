<script lang="ts">
	import { untrack } from 'svelte';
	import CheckboxGroup from './CheckboxGroup.svelte';
	import type { CheckboxGroupChangeEvent, CheckboxGroupOption } from './types.js';

	type Props = {
		initial?: readonly string[];
		required?: boolean;
		disabled?: boolean;
		custom?: boolean;
		onvaluechange?: (value: readonly string[], event: CheckboxGroupChangeEvent) => void;
	};

	type Channel = CheckboxGroupOption & { icon: string };

	let {
		initial = [],
		required = false,
		disabled = false,
		custom = false,
		onvaluechange
	}: Props = $props();
	let value = $state<readonly string[]>(untrack(() => initial));
	let smsDisabled = $state(false);
	const options: Channel[] = $derived([
		{ value: 'email', label: 'Email', description: 'Sent daily', icon: '@' },
		{ value: 'sms', label: 'SMS', disabled: smsDisabled, icon: '#' },
		{ value: 'push', label: 'Push', icon: '!' }
	]);
</script>

<form id="checkbox-group-form">
	<button type="reset">Reset</button>
</form>

{#if custom}
	<CheckboxGroup
		legend="Notify me by"
		name="channels"
		form="checkbox-group-form"
		{options}
		bind:value
		{onvaluechange}
	>
		{#snippet option(channel, state)}
			<strong data-testid="custom-{channel.value}">
				{channel.icon}
				{channel.label}{state.selected ? ' (on)' : ''}
			</strong>
		{/snippet}
	</CheckboxGroup>
{:else}
	<CheckboxGroup
		legend="Notify me by"
		name="channels"
		{options}
		bind:value
		{required}
		{disabled}
		form="checkbox-group-form"
		{onvaluechange}
		data-testid="group"
		class="custom-group"
	/>
{/if}

<output data-testid="value">{value.join(',') || 'none'}</output>
<button type="button" onclick={() => (value = ['push'])}>Select push externally</button>
<button type="button" onclick={() => (smsDisabled = true)}>Disable SMS</button>
