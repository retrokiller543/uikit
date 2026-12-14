<script lang="ts" generics="Item, Id extends string">
	import type { SortKey } from '@tosic/uikit-core/collection';
	import { columnSortId } from './columns.js';
	import type { TableColumn } from './types.js';

	type Props = {
		columns: readonly TableColumn<Item, Id>[];
		sort: SortKey | undefined;
		onsort: (id: string) => void;
		indexed: boolean;
	};

	let { columns, sort, onsort, indexed }: Props = $props();
</script>

<thead>
	<tr aria-rowindex={indexed ? 1 : undefined}>
		{#each columns as column (column.id)}
			{@const sortId = columnSortId(column)}
			{@const active = sortId !== undefined && sort?.id === sortId ? sort : undefined}
			<th
				scope="col"
				data-ui-table-header
				data-align={column.align ?? 'start'}
				data-sort={active?.direction}
				aria-sort={active?.direction}
			>
				{#if sortId === undefined}
					{#if typeof column.header === 'string'}{column.header}{:else}{@render column.header()}{/if}
				{:else}
					<button type="button" data-ui-table-sort onclick={() => onsort(sortId)}>
						{#if typeof column.header === 'string'}{column.header}{:else}{@render column.header()}{/if}
						<span data-ui-table-sort-indicator aria-hidden="true"></span>
					</button>
				{/if}
			</th>
		{/each}
	</tr>
</thead>
