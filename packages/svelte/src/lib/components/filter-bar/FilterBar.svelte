<!--
	@component
	A named `<search>` element that edits a collection's criteria and sort through its `query`: a
	search field for each search criterion, an inline checkbox for each boolean one (checked is
	`true`, unchecked is `null`), a chip that opens a panel for each select, range and custom
	criterion, a select for the sort, and a Reset button shown while any criterion is active,
	including one the bar does not show; Reset leaves the sort as it is. A polite status announces
	the number of results when it changes. Pressing Reset moves focus to the search field, or to the
	bar itself without one.

	`criteria` chooses which criteria show and in which order; the others still apply. A custom
	criterion without `options` is drawn by the `criterion` snippet, and `actions` adds content after
	the sort and Reset. `labels` replaces any of the English texts, `debounce` delays writing typed
	text and numbers, and `class` and every other attribute go to the `<search>`. No control of the
	bar belongs to a surrounding form.

	The component ships only structural CSS. A theme styles `[data-ui-filter-bar]`, its `search`,
	`toggle`, `criterion` (with `data-kind` and `data-active`), `trigger`, `panel`, `option`, `clear`,
	`sort`, `reset` and `summary` parts.

	@example
	```svelte
	<FilterBar {collection} aria-label="Filter accounts" criteria={['q', 'city', 'active']} />
	```
-->
<script lang="ts" generics="Id extends string = string">
	import { CollectionError } from '@tosic/uikit-core/collection';
	import type { Snippet } from 'svelte';
	import type { CriterionDefinition, CriterionValue } from '@tosic/uikit-core/collection';
	import Checkbox from '../checkbox/Checkbox.svelte';
	import Select from '../select/Select.svelte';
	import FilterBarCriterion from './FilterBarCriterion.svelte';
	import FilterBarSearch from './FilterBarSearch.svelte';
	import './filter-bar.css';
	import type { FilterBarCriterionContext, FilterBarLabels, FilterBarProps } from './types.js';

	const defaultLabels: FilterBarLabels = {
		any: 'Any',
		min: 'Min',
		max: 'Max',
		clear: (label) => `Clear ${label}`,
		reset: 'Reset',
		sort: 'Sort by',
		sortDefault: 'Default',
		sortOption: (label, direction) => `${label} (${direction})`,
		results: (total) => (total === 1 ? '1 result' : `${total} results`),
		range: (min, max) =>
			min === undefined ? `up to ${max}` : max === undefined ? `from ${min}` : `${min} to ${max}`,
		value: (label, value) => (value ? `${label}: ${value}` : label)
	};

	let {
		collection,
		criteria,
		sort = true,
		summary = true,
		debounce = 0,
		criterion,
		actions,
		labels,
		...rest
	}: FilterBarProps<Id> = $props();

	let bar = $state.raw<HTMLElement>();

	const text = $derived({ ...defaultLabels, ...labels });
	const query = $derived(collection.query as { criteria: Record<string, CriterionValue> });
	const definitions = $derived(
		collection.definitions.criteria as Record<string, CriterionDefinition<any, CriterionValue>>
	);
	const shown = $derived.by(() => {
		const ids = criteria ?? (Object.keys(definitions) as Id[]);

		for (const id of ids) {
			if (!Object.hasOwn(definitions, id)) {
				throw new CollectionError('unknown-criterion', `Unknown criterion "${id}".`);
			}
		}

		return ids;
	});
	const sorts = $derived(
		Object.entries(collection.definitions.sort as Record<string, { label: string }>)
	);
	const sortOptions = $derived(
		sorts.flatMap(([id, definition]) =>
			(['ascending', 'descending'] as const).map((direction) => ({
				value: JSON.stringify([id, direction]),
				label: text.sortOption(definition.label, direction)
			}))
		)
	);
	const sortValue = $derived.by(() => {
		const key = collection.query.sort[0];

		return key ? JSON.stringify([key.id, key.direction]) : undefined;
	});

	function valueOf(id: string): CriterionValue {
		return query.criteria[id] === undefined ? definitions[id].defaultValue : query.criteria[id];
	}

	function chooseSort(value: string | undefined): void {
		if (value === undefined) {
			collection.query.sort = [];
			return;
		}

		const [id, direction] = JSON.parse(value);

		collection.query.sort = [{ id, direction }];
	}

	function reset(): void {
		const field = bar?.querySelector<HTMLElement>('[data-ui-filter-bar-search] input');

		(field ?? bar)?.focus();
		collection.reset();
	}
</script>

<search tabindex="-1" {...rest} bind:this={bar} data-ui-filter-bar>
	{#each shown as id (id)}
		{@const definition = definitions[id]}
		{#if definition.kind === 'select' || definition.kind === 'range' || definition.kind === 'custom'}
			<FilterBarCriterion
				{query}
				{id}
				{definition}
				labels={text}
				{debounce}
				criterion={criterion as Snippet<[FilterBarCriterionContext]> | undefined}
			/>
		{:else}
			<div
				data-ui-filter-bar-criterion
				data-kind={definition.kind}
				data-active={definition.active(valueOf(id)) || undefined}
			>
				{#if definition.kind === 'search'}
					<span data-ui-filter-bar-search>
						<FilterBarSearch {query} {id} {definition} {debounce} />
					</span>
				{:else}
					<span data-ui-filter-bar-toggle>
						<Checkbox
							form=""
							bind:checked={
								() => valueOf(id) === true,
								(checked) => (query.criteria[id] = checked ? true : null)
							}
						>
							{#snippet label()}{definition.label}{/snippet}
						</Checkbox>
					</span>
				{/if}
			</div>
		{/if}
	{/each}
	{#if sort && sorts.length > 0}
		<span data-ui-filter-bar-sort>
			<Select
				form=""
				aria-label={text.sort}
				placeholder={text.sortDefault}
				options={sortOptions}
				bind:value={() => sortValue, chooseSort}
			/>
		</span>
	{/if}
	{#if collection.active.length > 0}
		<button type="button" data-ui-filter-bar-reset onclick={reset}>{text.reset}</button>
	{/if}
	{@render actions?.()}
	{#if summary}
		<span role="status" data-ui-filter-bar-summary>{text.results(collection.result.total)}</span>
	{/if}
</search>
