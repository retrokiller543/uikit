<!--
	@component
	A native `<table>` whose columns are data. Give it a `collection`, or plain `items` with a `key`
	(the table then sorts them in memory by the columns that have `sort`), a list of `columns` and a
	name: a `caption`, or `aria-label` or `aria-labelledby`. `class` and every other attribute go to
	the `<table>`.

	A sortable header holds a button that sets `query.sort` of the collection and toggles between
	ascending and descending; only the header of the active sort has `aria-sort`. The table is
	`aria-busy` while the collection loads or refreshes, and when the page shows fewer rows than
	the total it sets `aria-rowcount` and `aria-rowindex`, counting the header as row 1.

	With `onrowactivate`, a click on non-interactive content of a row activates it, and so does the
	visually hidden button in the row's first cell, the keyboard path. Links, buttons, form controls,
	labels, `<fieldset>`, `<summary>`, editable content, media players with `controls`, widgets and
	widget groups with an interactive `role`, popovers, dialogs and
	anything in `data-no-row-open` (unless `false`) do not, and a click in a nested table belongs to the nested row.
	A row whose `rowAttributes` give `data-no-row-open` cannot be activated at all. `rowAttributes`
	and `cellAttributes` add attributes to the native `<tr>` and cell (`<td>`, or `<th>` for a
	`rowHeader` column), but never replace the table's own; an `onclick` there runs first and its
	`preventDefault` stops the activation. The `cell` snippet renders a cell, `empty` the full-width
	row shown when there are no rows, and `labels` replaces the texts.

	With `selection`, a leading column holds a checkbox per row and, in the header, a select-all
	checkbox that selects the rows of the shown page and is checked, indeterminate or unchecked as all,
	some or none of them are selected; selected rows of other pages stay. Shift+click or Shift+Space
	selects the range from the row toggled last. A row that `selectable` rejects has a disabled
	checkbox named with the reason, and select-all and ranges leave it as it is. With a `collection`,
	create it with the `selection` option, which owns the selected keys and `onchange`; with plain
	`items`, use `bind:selected` (a `ReadonlySet` of keys), `selectable` and `onselectionchange`. A
	checkbox never activates its row.

	The component ships only structural CSS. A theme styles `[data-ui-table]`, its `header`, `sort`,
	`sort-indicator`, `row`, `cell`, `activate`, `empty`, `select-all` and `select` parts (the last two
	are the header and body cells holding the checkboxes), and the `data-status`, `data-density`,
	`data-align`, `data-sort`, `data-activatable`, `data-selected` and `data-unavailable` states. The
	checkboxes are the kit's Checkbox, which a theme styles by its own parts.

	@example Items sorted in memory
	```svelte
	<Table
		caption="Accounts"
		items={accounts}
		key={(account) => account.id}
		columns={[
			{ id: 'name', header: 'Name', value: (account) => account.name, sort: true },
			{ id: 'balance', header: 'Balance', value: (account) => account.balance, align: 'end', sort: true }
		]}
	/>
	```
-->
<script lang="ts" generics="Item, Id extends string = string">
	import {
		CollectionError,
		sortBy,
		type CollectionKey,
		type SortDefinition,
		type SortDefinitions
	} from '@tosic/uikit-core/collection';
	import { untrack } from 'svelte';
	import { createItemsCollection } from '../../collection/from-items.svelte.js';
	import { columnSortId, validateColumns } from './columns.js';
	import './table.css';
	import TableHead from './TableHead.svelte';
	import TableRow from './TableRow.svelte';
	import type { TableColumn, TableLabels, TableProps, TableRowContext } from './types.js';

	const defaultLabels: TableLabels = {
		empty: 'No results',
		activateRow: (name) => `Open row ${name}`,
		selectAll: 'Select all rows',
		selectRow: (name) => `Select row ${name}`,
		unavailableRow: (name, reason) => `Row ${name} cannot be selected: ${reason}`
	};

	let {
		collection,
		items,
		key,
		columns,
		caption,
		cell,
		empty,
		rowAttributes,
		cellAttributes,
		onrowactivate,
		rowLabel,
		selection = false,
		selected = $bindable(new Set<CollectionKey>()),
		selectable,
		onselectionchange,
		density = 'comfortable',
		labels,
		children: _children,
		...rest
	}: TableProps<Item, Id> = $props();

	const checked = $derived.by(() => {
		validateColumns(columns);

		return columns;
	});
	const definitions = $derived(
		new Map<string, SortDefinition<Item>>(
			checked.flatMap((column) => {
				return columnSortId(column) === undefined
					? []
					: [[column.id, sortBy<Item>({ label: column.id, value: column.value })]];
			})
		)
	);
	const unsorted: SortDefinition<Item> = { label: '', compare: () => 0 };
	/**
	 * The sort definitions of items mode. The collection reads its definitions once and keeps them,
	 * but the columns can change; this answers from the current columns, and treats the id of a
	 * column that is gone as a sort that keeps the items in their own order, so the sort applies
	 * again when the column returns.
	 */
	const sorts = new Proxy({} as SortDefinitions<Item>, {
		get: (_, id) => (typeof id === 'string' ? (definitions.get(id) ?? unsorted) : undefined),
		getOwnPropertyDescriptor: (_, id) =>
			typeof id === 'string'
				? { value: definitions.get(id) ?? unsorted, enumerable: true, configurable: true }
				: undefined
	});
	const own = untrack(() =>
		createItemsCollection<Item>({
			items: () => items ?? [],
			key: (item, index) => key!(item, index),
			sort: sorts,
			selection: {
				selectable: (item) => selectable?.(item) ?? true,
				value: () => selected,
				onchange: (next, change) => {
					selected = next;
					onselectionchange?.(next, change);
				}
			}
		})
	);
	const model = $derived.by(() => {
		const chosen = collection ?? own;

		if (selection && !chosen.selection) {
			throw new CollectionError(
				'selection-unavailable',
				'The table has `selection`, but its collection was created without the `selection` option.'
			);
		}

		return chosen;
	});
	const picking = $derived(selection ? model.selection : undefined);
	const result = $derived(model.result);
	const canSelectAny = $derived(
		picking !== undefined &&
			result.entries.some((entry) => picking.eligibility(entry.item) === true)
	);
	const status = $derived(model.status);
	const sortKey = $derived(model.query.sort[0]);
	const text = $derived({ ...defaultLabels, ...labels });
	const indexed = $derived(result.entries.length < result.total);
	const showEmpty = $derived(
		result.entries.length === 0 && (status === 'ready' || status === 'refreshing')
	);

	function nameOf(item: Item, entryKey: CollectionKey): string {
		return rowLabel ? rowLabel(item) : String(entryKey);
	}

	function selectLabelOf(item: Item, entryKey: CollectionKey): string {
		const name = nameOf(item, entryKey);
		const reason = picking?.eligibility(item);

		return typeof reason === 'string' && reason !== ''
			? text.unavailableRow(name, reason)
			: text.selectRow(name);
	}

	function sortIdOf(column: TableColumn<Item, Id>): string | undefined {
		const id = columnSortId(column);

		return collection || id === undefined ? id : column.id;
	}

	function toggleSort(id: string): void {
		const current = model.query.sort[0];
		const ascending = current?.id === id && current.direction === 'ascending';

		model.query.sort = [{ id, direction: ascending ? 'descending' : 'ascending' }];
	}

	function contextOf(index: number, entryKey: TableRowContext['key']): TableRowContext {
		return {
			key: entryKey,
			index,
			rowIndex: result.from + index,
			activatable: onrowactivate !== undefined
		};
	}
</script>

<table
	{...rest}
	data-ui-table
	data-status={status}
	data-density={density}
	aria-busy={status === 'loading' || status === 'refreshing' ? 'true' : undefined}
	aria-rowcount={indexed ? result.total + 1 : undefined}
>
	{#if caption !== undefined}
		<caption>
			{#if typeof caption === 'string'}{caption}{:else}{@render caption()}{/if}
		</caption>
	{/if}
	<TableHead
		columns={checked}
		sort={sortKey}
		sortId={sortIdOf}
		onsort={toggleSort}
		{indexed}
		selection={picking}
		selectLabel={text.selectAll}
		selectDisabled={!canSelectAny}
	/>
	<tbody>
		{#each result.entries as entry, index (entry.key)}
			{@const context = contextOf(index, entry.key)}
			<TableRow
				item={entry.item}
				columns={checked}
				{context}
				{indexed}
				activateLabel={text.activateRow(nameOf(entry.item, entry.key))}
				selection={picking}
				selectLabel={selectLabelOf(entry.item, entry.key)}
				{cell}
				{rowAttributes}
				{cellAttributes}
				{onrowactivate}
			/>
		{/each}
		{#if showEmpty}
			<tr data-ui-table-empty>
				<td colspan={checked.length + (picking ? 1 : 0)}>
					{#if empty}{@render empty({
							columnCount: checked.length + (picking ? 1 : 0)
						})}{:else}{text.empty}{/if}
				</td>
			</tr>
		{/if}
	</tbody>
</table>
