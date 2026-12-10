<script lang="ts">
	import Accordion from './Accordion.svelte';
	import type {
		AccordionItem,
		AccordionMultipleChange,
		AccordionProps,
		AccordionSingleChange
	} from './types.js';

	type Data = { hint: string };

	type Props = {
		multiple?: boolean;
		collapsible?: boolean;
		/** Bind the value instead of using `defaultValue`. */
		bound?: boolean;
		/** Render the `item` and `header` snippets. */
		custom?: boolean;
		value?: string | string[] | undefined;
		defaultValue?: string | string[];
		items?: AccordionItem<string, Data>[];
		disabled?: boolean;
		headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
		onvaluechange?: (
			change: AccordionSingleChange<string, Data> & AccordionMultipleChange<string, Data>
		) => void;
	};

	const defaults: AccordionItem<string, Data>[] = [
		{ value: 'a', label: 'Alpha', content: 'Alpha panel', data: { hint: 'first' } },
		{ value: 'b', label: 'Beta', content: 'Beta panel', data: { hint: 'second' } },
		{ value: 'c', label: 'Gamma', content: 'Gamma panel', disabled: true, data: { hint: 'x' } },
		{ value: 'd', label: 'Delta', content: 'Delta panel', data: { hint: 'fourth' } }
	];

	let {
		bound = false,
		custom = false,
		value = $bindable(),
		defaultValue,
		items = defaults,
		multiple = false,
		...rest
	}: Props = $props();

	const shared = $derived({
		items,
		multiple,
		id: 'acc',
		class: 'custom-accordion',
		'data-testid': 'root',
		...(custom ? { item: panel, header } : {}),
		...rest
	});
</script>

{#snippet panel(entry: AccordionItem<string, Data>)}
	<p>Panel for {entry.label} ({entry.data?.hint})</p>
{/snippet}
{#snippet header(entry: AccordionItem<string, Data>)}
	{entry.label}
	<small aria-hidden="true">{entry.data?.hint}</small>
{/snippet}

{#if bound}
	<Accordion
		{...shared as AccordionProps<string, Data>}
		bind:value={() => value as never, (next) => (value = next)}
	/>
	<output data-testid="json">{JSON.stringify(value ?? null)}</output>
	<output data-testid="value">{Array.isArray(value) ? value.join(',') : (value ?? '')}</output>
{:else}
	<Accordion {...{ ...shared, defaultValue } as AccordionProps<string, Data>} />
{/if}
