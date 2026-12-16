<!--
	@component
	The content of a criterion chip's popover: option buttons for a single choice, a CheckboxGroup for
	several, two number inputs for a range, or the `criterion` snippet for a custom criterion without
	options. Its controls sit outside any surrounding form, so a form's reset or Enter never touches
	them. Internal: not part of the public API.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type {
		CriterionDefinition,
		CriterionOption,
		CriterionValue,
		RangeValue
	} from '@tosic/uikit-core/collection';
	import { CheckboxGroup } from '../checkbox-group/index.js';
	import FilterBarRange from './FilterBarRange.svelte';
	import type { FilterBarCriterionContext, FilterBarLabels } from './types.js';

	type Props = {
		/** The id of the criterion. */
		id: string;
		/** The criterion's definition. */
		definition: CriterionDefinition<any, CriterionValue>;
		/** The criterion's current value. */
		value: CriterionValue;
		/** Whether the value narrows the collection. */
		active: boolean;
		/** The accessible name of the panel, the same as the trigger's. */
		name: string;
		/** The texts and names of the bar's parts. */
		labels: FilterBarLabels;
		/** Writes the criterion's value to the query. */
		set: (value: CriterionValue) => void;
		/** Sets the criterion back to its default value. */
		reset: () => void;
		/** Closes the panel and returns focus to the trigger. */
		close: () => void;
		/** The milliseconds a range waits after the last keystroke before writing. */
		debounce?: number;
		/** Renders a custom criterion that has no options. */
		criterion?: Snippet<[FilterBarCriterionContext]>;
	};

	let {
		id,
		definition,
		value,
		active,
		name,
		labels,
		set,
		reset,
		close,
		debounce,
		criterion
	}: Props = $props();

	const options = $derived(definition.options);
	const multiple = $derived(definition.multiple || Array.isArray(definition.defaultValue));
	const selected = $derived((Array.isArray(value) ? value : [value]).map(String));
	const context = $derived({ id, definition, value, set, reset });

	function choose(option?: CriterionOption): void {
		if (option) set(option.value);
		else reset();

		close();
	}

	function chooseMany(texts: readonly string[]): void {
		set(
			(options ?? []).filter((option) => texts.includes(String(option.value))).map((o) => o.value)
		);
	}
</script>

<section aria-label={name} data-ui-filter-bar-panel>
	{#if definition.kind === 'range'}
		<FilterBarRange value={value as RangeValue} {set} {labels} {debounce} />
	{:else if options && multiple}
		<CheckboxGroup
			legend={definition.label}
			form=""
			options={options.map((option) => ({ value: String(option.value), label: option.label }))}
			bind:value={() => selected, chooseMany}
		/>
	{:else if options}
		<button type="button" aria-pressed={!active} data-ui-filter-bar-option onclick={() => choose()}>
			{labels.any}
		</button>
		{#each options as option (String(option.value))}
			<button
				type="button"
				aria-pressed={active && selected.includes(String(option.value))}
				data-ui-filter-bar-option
				onclick={() => choose(option)}
			>
				{option.label}
			</button>
		{/each}
	{:else if criterion}
		{@render criterion(context)}
	{/if}
</section>
