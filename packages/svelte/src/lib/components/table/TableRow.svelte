<!-- @component Internal: one body row of a Table, its cells and its activation. -->
<script lang="ts" generics="Item, Id extends string">
	import { opensRow } from './columns.js';
	import type { TableColumn, TableRowContext, TableTemplates } from './types.js';

	type Props = {
		item: Item;
		columns: readonly TableColumn<Item, Id>[];
		context: TableRowContext;
		indexed: boolean;
		activateLabel: string;
		cell: TableTemplates<Item, Id>['cell'];
		rowAttributes: TableTemplates<Item, Id>['rowAttributes'];
		cellAttributes: TableTemplates<Item, Id>['cellAttributes'];
		onrowactivate: TableTemplates<Item, Id>['onrowactivate'];
	};

	let {
		item,
		columns,
		context,
		indexed,
		activateLabel,
		cell,
		rowAttributes,
		cellAttributes,
		onrowactivate
	}: Props = $props();

	const extra = $derived(rowAttributes?.(item, context));
	const locked = $derived(![undefined, null, false, 'false'].includes(extra?.['data-no-row-open']));
	const activatable = $derived(context.activatable && !locked);
	const rowContext = $derived({ ...context, activatable });

	function clicked(event: MouseEvent & { currentTarget: HTMLTableRowElement }): void {
		(extra?.onclick as ((event: MouseEvent) => void) | null | undefined)?.(event);

		if (activatable && onrowactivate && opensRow(event, event.currentTarget)) {
			onrowactivate(item, rowContext, event);
		}
	}
</script>

{#snippet content(column: TableColumn<Item, Id>, value: unknown)}
	{#if cell}
		{@render cell(item, column, { ...rowContext, value })}
	{:else}
		{value}
	{/if}
{/snippet}

<tr
	{...extra}
	data-ui-table-row
	data-no-row-open={locked ? extra?.['data-no-row-open'] : undefined}
	data-key={context.key}
	data-activatable={activatable || undefined}
	aria-rowindex={indexed ? context.rowIndex + 1 : undefined}
	onclick={clicked}
>
	{#each columns as column, position (column.id)}
		{@const value = column.value(item)}
		<svelte:element
			this={column.rowHeader ? 'th' : 'td'}
			{...cellAttributes?.(item, column, rowContext)}
			data-ui-table-cell
			data-align={column.align ?? 'start'}
			scope={column.rowHeader ? 'row' : undefined}
			colspan={undefined}
		>
			{#if activatable && position === 0}
				<button type="button" data-ui-table-activate aria-label={activateLabel}></button>
			{/if}
			{@render content(column, value)}
		</svelte:element>
	{/each}
</tr>
