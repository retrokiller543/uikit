<!-- @component Internal: the header row of a Table, with a sort button in each sortable column. -->
<script lang="ts" generics="Item, Id extends string">
	import type { SortKey } from '@tosic/uikit-core/collection';
	import PageCheckbox from '../../collection/PageCheckbox.svelte';
	import type { CollectionSelection } from '../../collection/types.js';
	import type { TableColumn } from './types.js';

	type Props = {
		columns: readonly TableColumn<Item, Id>[];
		sort: SortKey | undefined;
		sortId: (column: TableColumn<Item, Id>) => string | undefined;
		onsort: (id: string) => void;
		indexed: boolean;
		/** The selection to show the select-all checkbox for, when the table has one. */
		selection: CollectionSelection<any> | undefined;
		/** The accessible name of the select-all checkbox. */
		selectLabel: string;
		/** Whether no row of the shown page can be selected. */
		selectDisabled: boolean;
	};

	let { columns, sort, sortId, onsort, indexed, selection, selectLabel, selectDisabled }: Props =
		$props();

	const activeColumn = $derived(sort && columns.find((column) => sortId(column) === sort.id));
</script>

{#snippet label(column: TableColumn<Item, Id>)}
	{#if typeof column.header === 'string'}{column.header}{:else}{@render column.header()}{/if}
{/snippet}

<thead>
	<tr aria-rowindex={indexed ? 1 : undefined}>
		{#if selection}
			<th scope="col" data-ui-table-header data-ui-table-select-all>
				<PageCheckbox {selection} label={selectLabel} disabled={selectDisabled} />
			</th>
		{/if}
		{#each columns as column (column.id)}
			{@const id = sortId(column)}
			{@const active = column === activeColumn ? sort : undefined}
			<th
				scope="col"
				data-ui-table-header
				data-align={column.align ?? 'start'}
				data-sort={active?.direction}
				aria-sort={active?.direction}
			>
				{#if id === undefined}
					{@render label(column)}
				{:else}
					<button type="button" data-ui-table-sort onclick={() => onsort(id)}>
						{@render label(column)}
						<span data-ui-table-sort-indicator aria-hidden="true"></span>
					</button>
				{/if}
			</th>
		{/each}
	</tr>
</thead>
