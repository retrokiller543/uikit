<script lang="ts">
	import ToggleGroup from './ToggleGroup.svelte';
	import type {
		ToggleGroupMultipleChange,
		ToggleGroupOption,
		ToggleGroupSingleChange
	} from './types.js';

	type Data = { hint: string };

	type Props = {
		type?: 'single' | 'multiple';
		/** Bind the value instead of using `defaultValue`. */
		bound?: boolean;
		value?: string | string[] | undefined;
		defaultValue?: string | string[];
		options?: ToggleGroupOption<string, Data>[];
		required?: boolean;
		disabled?: boolean;
		onvaluechange?: (
			change: ToggleGroupSingleChange<string, Data> & ToggleGroupMultipleChange<string, Data>
		) => void;
	};

	const defaults: ToggleGroupOption<string, Data>[] = [
		{ value: 'a', label: 'Alpha', data: { hint: 'first' } },
		{ value: 'b', label: 'Beta', data: { hint: 'second' } },
		{ value: 'c', label: 'Gamma', disabled: true, data: { hint: 'third' } }
	];

	let {
		type = 'single',
		bound = false,
		value = $bindable(),
		defaultValue,
		options = defaults,
		...rest
	}: Props = $props();
</script>

{#snippet option(item: ToggleGroupOption<string, Data>, state: { selected: boolean })}
	{item.label}<i aria-hidden="true">{state.selected ? '*' : ''}</i><small>{item.data?.hint}</small>
{/snippet}

{#if type === 'multiple'}
	{#if bound}
		<ToggleGroup
			type="multiple"
			bind:value={value as string[]}
			{options}
			{option}
			{...rest as object}
			aria-label="Letters"
			class="custom-group"
			id="group"
		/>
	{:else}
		<ToggleGroup
			type="multiple"
			defaultValue={defaultValue as string[]}
			{options}
			{option}
			{...rest as object}
			aria-label="Letters"
			class="custom-group"
			id="group"
		/>
	{/if}
{:else if bound}
	<ToggleGroup
		type="single"
		bind:value={value as string | undefined}
		{options}
		{option}
		{...rest as object}
		aria-label="Letters"
		class="custom-group"
		id="group"
	/>
{:else}
	<ToggleGroup
		type="single"
		defaultValue={defaultValue as string | undefined}
		{options}
		{option}
		{...rest as object}
		aria-label="Letters"
		class="custom-group"
		id="group"
	/>
{/if}
<output data-testid="bound">{JSON.stringify(value ?? null)}</output>
