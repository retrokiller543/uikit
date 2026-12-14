<script lang="ts" generics="Item, Id extends string">
	import { isActivationTarget } from './columns.js';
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

	function clicked(event: MouseEvent & { currentTarget: HTMLTableRowElement }): void {
		(extra?.onclick as ((event: MouseEvent) => void) | null | undefined)?.(event);

		const row = event.currentTarget;
		const target = event.target instanceof Element ? event.target : null;
		const own = target?.closest('[data-ui-table-activate]')?.closest('tr') === row;

		if (onrowactivate && !event.defaultPrevented && (own || isActivationTarget(event, row))) {
			onrowactivate(item, context, event);
		}
	}
</script>

{#snippet content(column: TableColumn<Item, Id>, value: unknown)}
	{#if cell}
		{@render cell(item, column, { ...context, value })}
	{:else}
		{value}
	{/if}
{/snippet}

<tr
	{...extra}
	data-ui-table-row
	data-key={context.key}
	data-activatable={context.activatable || undefined}
	aria-rowindex={indexed ? context.rowIndex + 1 : undefined}
	onclick={clicked}
>
	{#each columns as column, position (column.id)}
		{@const value = column.value(item)}
		<svelte:element
			this={column.rowHeader ? 'th' : 'td'}
			{...cellAttributes?.(item, column, context)}
			data-ui-table-cell
			data-align={column.align ?? 'start'}
			scope={column.rowHeader ? 'row' : undefined}
			colspan={undefined}
		>
			{#if context.activatable && position === 0}
				<button type="button" data-ui-table-activate aria-label={activateLabel}></button>
			{/if}
			{@render content(column, value)}
		</svelte:element>
	{/each}
</tr>
