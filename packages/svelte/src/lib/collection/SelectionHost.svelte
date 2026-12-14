<!-- Test-only: a select-all checkbox and a checkbox per row of a collection with a selection. -->
<script lang="ts" generics="Item">
	import Checkbox from '../components/checkbox/Checkbox.svelte';
	import { pageSelectionHandler, rowSelectionHandlers, ignoreWrite } from './selection-input.js';
	import type { CollectionResult } from '@tosic/uikit-core/collection';
	import type { CollectionSelection } from './types.js';

	let {
		collection
	}: {
		collection: {
			result: CollectionResult<Item>;
			selection: CollectionSelection<Item> | undefined;
		};
	} = $props();
	const selection = $derived(collection.selection!);
</script>

<Checkbox
	aria-label="All"
	bind:checked={() => selection.pageState === 'all', ignoreWrite}
	bind:indeterminate={() => selection.pageState === 'some', ignoreWrite}
	onchange={pageSelectionHandler(selection)}
/>
{#each collection.result.entries as entry (entry.key)}
	<Checkbox
		aria-label={`Row ${entry.key}`}
		bind:checked={() => selection.has(entry.key), ignoreWrite}
		disabled={selection.eligibility(entry.item) !== true}
		{...rowSelectionHandlers(selection, entry.key)}
	/>
{/each}
