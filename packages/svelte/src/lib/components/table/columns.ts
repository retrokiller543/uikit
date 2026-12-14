import { CollectionError } from '@tosic/uikit-core/collection';
import type { TableColumn } from './types.js';

const interactiveSelector = [
	'a',
	'button',
	'input',
	'label',
	'select',
	'summary',
	'textarea',
	'[contenteditable]:not([contenteditable="false"])',
	'[data-no-row-open]'
].join(', ');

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
 * Whether a click on `event`'s target may activate `row`: false when the default was prevented, or
 * when the target, up to and including `row`, is interactive or inside `data-no-row-open`.
 */
export function isActivationTarget(event: MouseEvent, row: HTMLElement): boolean {
	if (event.defaultPrevented) {
		return false;
	}

	const target = event.target;
	const start = target instanceof Element ? target : (target as Node | null)?.parentElement;
	const match = start?.closest(interactiveSelector);

	return !(match && row.contains(match));
}
