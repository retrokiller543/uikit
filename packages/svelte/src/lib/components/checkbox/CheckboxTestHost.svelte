<script lang="ts">
	import { untrack } from 'svelte';
	import Checkbox from './Checkbox.svelte';
	import type { CheckboxChangeEvent } from './types.js';

	type Props = {
		compact?: boolean;
		defaultChecked?: boolean;
		indeterminate?: boolean;
		disabled?: boolean;
		required?: boolean;
		form?: string;
		onchange?: (event: CheckboxChangeEvent) => void;
	};

	let {
		compact = false,
		defaultChecked = false,
		indeterminate: initialIndeterminate = false,
		disabled = false,
		required = false,
		form,
		onchange
	}: Props = $props();
	let checked = $state(untrack(() => defaultChecked));
	let indeterminate = $state(untrack(() => initialIndeterminate));
</script>

<form id="checkbox-form">
	<button type="reset">Reset</button>
</form>

{#if compact}
	<Checkbox
		name="consent"
		value="accepted"
		bind:checked
		bind:indeterminate
		{disabled}
		{required}
		{form}
		{onchange}
		aria-label="Select row"
	/>
{:else}
	<Checkbox
		name="consent"
		value="accepted"
		bind:checked
		bind:indeterminate
		{disabled}
		{required}
		{form}
		{onchange}
	>
		{#snippet label()}Accept terms{/snippet}
		{#snippet description()}Required to continue.{/snippet}
	</Checkbox>
{/if}

<output data-testid="checkbox-state">
	{indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked'}
</output>
<button type="button" onclick={() => (checked = true)}>Check externally</button>
