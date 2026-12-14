<!--
	@component
	One criterion of a FilterBar that opens a panel: a select, a range or a custom criterion. A
	trigger named for the criterion and its value opens the panel in a Popover, and a separate clear
	button, shown while the criterion is active, puts it back to its default. Focus returns to the
	trigger after a single choice and Escape, and moves to it before clearing. Internal: not part of
	the public API.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type {
		CriterionDefinition,
		CriterionOption,
		CriterionValue,
		RangeValue
	} from '@tosic/uikit-core/collection';
	import { Popover } from '../popover/index.js';
	import FilterBarPanel from './FilterBarPanel.svelte';
	import type { FilterBarCriterionContext, FilterBarLabels } from './types.js';

	type Props = {
		/** The query of the collection the chip edits. */
		query: { criteria: Record<string, CriterionValue> };
		/** The id of the criterion. */
		id: string;
		/** The criterion's definition. */
		definition: CriterionDefinition<any, CriterionValue>;
		/** The texts and names of the bar's parts. */
		labels: FilterBarLabels;
		/** The milliseconds a range waits after the last keystroke before writing. */
		debounce?: number;
		/** Renders a custom criterion that has no options. */
		criterion?: Snippet<[FilterBarCriterionContext]>;
	};

	let { query, id, definition, labels, debounce = 0, criterion }: Props = $props();

	let open = $state(false);
	let triggerElement = $state.raw<HTMLElement>();

	const value = $derived(
		query.criteria[id] === undefined ? definition.defaultValue : query.criteria[id]
	);
	const active = $derived(definition.active(value));
	const chosen = $derived.by((): CriterionOption[] => {
		const selected = (Array.isArray(value) ? value : [value]).map(String);

		return (definition.options ?? []).filter((option) => selected.includes(String(option.value)));
	});
	const valueText = $derived.by(() => {
		if (!active) return labels.any;
		if (definition.kind === 'range')
			return labels.range((value as RangeValue).min, (value as RangeValue).max);
		if (definition.options) return chosen.map((option) => option.label).join(', ');

		return value !== null && typeof value === 'object' ? '' : String(value);
	});
	const name = $derived(labels.value(definition.label, valueText, { id, value }));

	function set(next: CriterionValue): void {
		query.criteria[id] = next;
	}

	function reset(): void {
		set($state.snapshot(definition.defaultValue) as CriterionValue);
	}

	function clear(): void {
		triggerElement?.focus();
		reset();
	}
</script>

<div data-ui-filter-bar-criterion data-kind={definition.kind} data-active={active || undefined}>
	<Popover bind:open autoFocus={false}>
		{#snippet trigger({ attachment, toggle })}
			<button
				type="button"
				data-ui-filter-bar-trigger
				onclick={toggle}
				{@attach attachment}
				{@attach (element) => {
					triggerElement = element;

					return () => {
						if (triggerElement === element) triggerElement = undefined;
					};
				}}
			>
				{name}
			</button>
		{/snippet}
		{#snippet content({ close })}
			<FilterBarPanel
				{id}
				{definition}
				{value}
				{chosen}
				{name}
				{labels}
				{set}
				{reset}
				{close}
				{debounce}
				{criterion}
			/>
		{/snippet}
	</Popover>
	{#if active}
		<button
			type="button"
			data-ui-filter-bar-clear
			aria-label={labels.clear(definition.label)}
			onclick={clear}
		>
			<span aria-hidden="true">×</span>
		</button>
	{/if}
</div>
