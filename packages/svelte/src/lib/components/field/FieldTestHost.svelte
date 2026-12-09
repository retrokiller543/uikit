<script lang="ts">
	import type { FieldControlProps, FieldIssue, FieldIssueSource } from './types.js';
	import Field from './Field.svelte';
	import Input from './Input.svelte';
	import Select from '../select/Select.svelte';

	type Mode = 'plain' | 'manual' | 'remote' | 'types' | 'toggle' | 'reset' | 'select';
	type Props = {
		mode?: Mode;
		issues?: readonly FieldIssue[];
		description?: boolean;
		required?: boolean;
		disabled?: boolean;
		oninput?: (value: string) => void;
	};

	let {
		mode = 'plain',
		issues = [],
		description = true,
		required = false,
		disabled = false,
		oninput
	}: Props = $props();
	let value = $state('Everyday account');
	let agreed = $state(false);
	let toggled = $state<readonly FieldIssue[]>([]);
	let amount = $state<string | number | undefined>(undefined);

	const field: FieldIssueSource = {
		issues: () => issues
	};
</script>

{#snippet label()}Account name{/snippet}
{#snippet control(props: FieldControlProps)}
	<Input
		name="name"
		bind:value
		class="custom-input"
		oninput={() => oninput?.(String(value))}
		{...props}
	/>
{/snippet}
{#snippet fieldDescription()}Shown on statements.{/snippet}
{#snippet errors(currentIssues: readonly FieldIssue[])}
	{#each currentIssues as issue, index (`${issue.message}-${index}`)}
		<p>{issue.message}</p>
	{/each}
{/snippet}

{#snippet selectControl(props: FieldControlProps)}
	<Select name="name" options={[{ value: 'a', label: 'Alpha' }]} {...props} />
{/snippet}

{#if mode === 'select'}
	<Field
		issues={[{ message: 'Pick one.' }]}
		{label}
		control={selectControl}
		{errors}
		description={fieldDescription}
	/>
{:else if mode === 'reset'}
	<form>
		<Input aria-label="Name" bind:value />
		<Input type="checkbox" aria-label="Agree" bind:checked={agreed} />
		<button type="reset">Reset</button>
	</form>
	<output data-testid="reset-state">{value}:{agreed}</output>
{:else if mode === 'toggle'}
	<button
		type="button"
		onclick={() => (toggled = toggled.length ? [] : [{ message: 'Required.' }])}
	>
		Toggle
	</button>
	<Field issues={toggled} {label} {control} {errors} />
{:else if mode === 'types'}
	<label>Agree <Input type="checkbox" bind:checked={agreed} /></label>
	<label>Amount <Input type="number" bind:value={amount} /></label>
	<output data-testid="types-state">{agreed}:{amount}:{typeof amount}</output>
{:else if mode === 'remote'}
	<Field
		{field}
		{label}
		{control}
		{errors}
		description={description ? fieldDescription : undefined}
		{required}
		{disabled}
	/>
{:else if mode === 'manual'}
	<Field
		{issues}
		{label}
		{control}
		{errors}
		description={description ? fieldDescription : undefined}
		{required}
		{disabled}
	/>
{:else}
	<Field
		{label}
		{control}
		description={description ? fieldDescription : undefined}
		{required}
		{disabled}
	/>
{/if}
