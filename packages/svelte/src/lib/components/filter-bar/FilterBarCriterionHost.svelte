<script lang="ts">
	import { untrack } from 'svelte';
	import { customCriterion, rangeCriterion, selectCriterion } from '@tosic/uikit-core/collection';
	import { createCollection } from '../../collection/collection.svelte.js';
	import { localSource } from '../../collection/sources.js';
	import FilterBarCriterion from './FilterBarCriterion.svelte';
	import { defaultLabels } from './labels.js';
	import type { FilterBarLabels } from './types.js';

	type Props = {
		/** Replaces the default labels. */
		labels?: Partial<FilterBarLabels>;
		/** The criterion the chip edits. */
		id: 'city' | 'tags' | 'balance' | 'loader' | 'window' | 'note' | 'level' | 'groups';
		debounce?: number;
		/** Wraps the chip in a form with a reset button and a submit counter. */
		inForm?: boolean;
		/** The starting values of the criteria. */
		initial?: Record<string, unknown>;
	};

	type Row = { id: number };

	let { id, debounce = 0, inForm = false, labels = {}, initial }: Props = $props();

	const cities = [
		{ value: 'Stockholm', label: 'Stockholm' },
		{ value: 'Malmo', label: 'Malmo' },
		{ value: 'Oslo', label: 'Oslo' }
	];
	const collection = createCollection({
		key: (row: Row) => row.id,
		source: localSource(() => []),
		initial: untrack(() => ({ criteria: initial })),
		criteria: {
			city: selectCriterion<Row, string>({ label: 'City', value: () => null, options: cities }),
			tags: selectCriterion<Row, string>({
				label: 'Tags',
				value: () => null,
				options: cities,
				multiple: true
			}),
			balance: rangeCriterion<Row>({ label: 'Balance', value: () => null }),
			loader: customCriterion<Row, number | null>({
				label: 'Loader',
				defaultValue: null,
				match: () => true,
				options: [
					{ value: 1, label: 'Bank' },
					{ value: 2, label: 'CSV' }
				]
			}),
			note: customCriterion<Row, string>({ label: 'Note', defaultValue: '', match: () => true }),
			level: customCriterion<Row, number>({
				label: 'Level',
				defaultValue: 0,
				match: () => true,
				options: [
					{ value: 0, label: 'Basic' },
					{ value: 1, label: 'High' }
				]
			}),
			groups: customCriterion<Row, string[]>({
				label: 'Groups',
				defaultValue: [],
				match: () => true,
				options: cities
			}),
			window: customCriterion<Row, { days?: number }>({
				label: 'Window',
				defaultValue: {},
				match: () => true
			})
		}
	});
	const { query, definitions } = collection;

	const merged = $derived({ ...defaultLabels, ...labels });
	let submits = $state(0);
</script>

{#snippet chip()}
	<FilterBarCriterion {query} {id} definition={definitions.criteria[id]} labels={merged} {debounce}>
		{#snippet criterion({ value, set, reset })}
			<button type="button" onclick={() => set({ days: 10 })}>Last 10 days</button>
			<button type="button" onclick={() => set('hi')}>Say hi</button>
			<button type="button" onclick={reset}>Forget window</button>
			<output data-testid="window">{JSON.stringify(value)}</output>
		{/snippet}
	</FilterBarCriterion>
{/snippet}

{#if inForm}
	<form
		onsubmit={(event) => {
			event.preventDefault();
			submits++;
		}}
	>
		{@render chip()}
		<button type="reset">Reset form</button>
	</form>
{:else}
	{@render chip()}
{/if}
<button type="button" onclick={() => collection.reset()}>Reset all</button>
<button type="button" onclick={() => (query.criteria.tags = ['Oslo'])}>Change tags</button>
<button type="button" onclick={() => (query.criteria.balance = { min: 7 })}>Outside balance</button>
<output data-testid="criteria">{JSON.stringify(query.criteria)}</output>
<output data-testid="submits">{submits}</output>
