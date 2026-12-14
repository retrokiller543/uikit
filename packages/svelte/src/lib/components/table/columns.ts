import { CollectionError } from '@tosic/uikit-core/collection';
import type { TableColumn } from './types.js';

const activatableRowSelector = '[data-ui-table-row][data-activatable]';
const interactiveSelector =
	'[data-ui-table-select], a, button, dialog, fieldset, input, label, select, summary, textarea, audio[controls], video[controls], [popover], [contenteditable]:not([contenteditable="false"]), [data-no-row-open]:not([data-no-row-open="false"]), [role="button"], [role="link"], [role="option"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="slider"], [role="spinbutton"], [role="combobox"], [role="textbox"], [role="treeitem"], [role="searchbox"], [role="grid"], [role="listbox"], [role="menu"], [role="menubar"], [role="radiogroup"], [role="tablist"], [role="tree"], [role="treegrid"], [role="alertdialog"], [role="dialog"], [role="group"], [role="scrollbar"], [role="toolbar"]';

/** Throws `CollectionError` `invalid-column` for an empty id and `duplicate-column` for a repeated one. */
export function validateColumns(columns: readonly TableColumn<any, string>[]): void {
	const ids = new Set<string>();

	for (const column of columns) {
		if (column.id === '') {
			throw new CollectionError('invalid-column', 'A column needs a non-empty id.');
		}

		if (ids.has(column.id)) {
			throw new CollectionError('duplicate-column', `Duplicate column "${column.id}".`);
		}

		ids.add(column.id);
	}
}

/** The sort id a column's header sorts by: its `id` for `sort: true`, the given string, or `undefined` when it is not sortable. */
export function columnSortId(column: TableColumn<any, string>): string | undefined {
	if (column.sort === true) {
		return column.id;
	}

	return column.sort;
}

/**
 * Whether a click opens `row`, decided from the path of `event` up to and including `row`, so an
 * element that removed itself from the tree still counts. It does not when the default was
 * prevented, when the nearest activatable table row in the path is not `row` (a nested table's row
 * handles its own click), or when the path holds an interactive element, a layer or
 * `data-no-row-open` (unless `false`). The row's own `data-ui-table-activate` button always opens it.
 */
export function opensRow(event: MouseEvent, row: HTMLElement): boolean {
	const elements = event.composedPath().filter((node): node is Element => node instanceof Element);
	const path = elements.slice(0, elements.indexOf(row) + 1);
	const nearest = path.find((element) => element.matches(activatableRowSelector));

	if (event.defaultPrevented || nearest !== row) {
		return false;
	}

	return (
		path.some((element) => element.matches('[data-ui-table-activate]')) ||
		!path.some((element) => element.matches(interactiveSelector))
	);
}
