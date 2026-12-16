<!-- Test-only: a select-all checkbox and a checkbox per row of a collection with a selection. -->
<script lang="ts" generics="Item">
	import PageCheckbox from './PageCheckbox.svelte';
	import RowCheckbox from './RowCheckbox.svelte';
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

<PageCheckbox {selection} label="All" disabled={false} />
{#each collection.result.entries as entry (entry.key)}
	<RowCheckbox
		{selection}
		itemKey={entry.key}
		label={`Row ${entry.key}`}
		disabled={selection.eligibility(entry.item) !== true}
	/>
{/each}
