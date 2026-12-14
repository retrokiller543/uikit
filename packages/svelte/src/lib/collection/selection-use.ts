import {
	CollectionError,
	type CollectionEntry,
	type CollectionKey
} from '@tosic/uikit-core/collection';
import type { Collection, CollectionSelection, SelectionOptions } from './types.js';

/**
 * The selection of the collection a component shows, for a component whose `selection` prop is on.
 * Throws `CollectionError` `selection-unavailable` when the collection was created without the
 * `selection` option.
 *
 * @param model - The collection the component shows.
 * @param component - The component's name as it reads in the message, such as `table`.
 */
export function requireSelection<Item>(
	model: Collection<Item, any, any>,
	component: string
): CollectionSelection<Item> {
	const { selection } = model;

	if (!selection) {
		throw new CollectionError(
			'selection-unavailable',
			`The ${component} has \`selection\`, but its collection was created without the \`selection\` option.`
		);
	}

	return selection;
}

/** Whether at least one of the shown entries can be selected, which enables select-all. */
export function canSelectAny<Item>(
	selection: CollectionSelection<Item> | undefined,
	entries: readonly CollectionEntry<Item>[]
): boolean {
	return (
		selection !== undefined && entries.some((entry) => selection.eligibility(entry.item) === true)
	);
}

/** The label functions of a component's checkboxes. */
export type SelectionLabels = {
	selectRow: (name: string) => string;
	unavailableRow: (name: string, reason: string) => string;
};

/**
 * The accessible name of an item's checkbox: the reason when it cannot be selected and has one,
 * otherwise the plain name.
 */
export function selectionLabel<Item>(
	selection: CollectionSelection<Item> | undefined,
	item: Item,
	name: string,
	labels: SelectionLabels
): string {
	const reason = selection?.eligibility(item);

	return typeof reason === 'string' && reason !== ''
		? labels.unavailableRow(name, reason)
		: labels.selectRow(name);
}

/** Whether the item cannot be selected. */
export function isUnavailable<Item>(
	selection: CollectionSelection<Item> | undefined,
	item: Item
): boolean {
	return selection !== undefined && selection.eligibility(item) !== true;
}

/**
 * The `selection` option of the collection a component makes from its plain items: the keys live in
 * the component's bindable `selected` prop. Each getter is read again on every use.
 */
export function boundSelection<Item>(props: {
	selectable: () => SelectionOptions<Item>['selectable'];
	selected: () => ReadonlySet<CollectionKey>;
	/** Writes the new keys to `selected`, before `onchange` is called. */
	write: (next: ReadonlySet<CollectionKey>) => void;
	onchange: () => SelectionOptions<Item>['onchange'];
}): SelectionOptions<Item> {
	return {
		selectable: (item) => {
			const selectable = props.selectable();

			return selectable ? selectable(item) : true;
		},
		value: props.selected,
		onchange: (next, change) => {
			props.write(next);
			props.onchange()?.(next, change);
		}
	};
}
