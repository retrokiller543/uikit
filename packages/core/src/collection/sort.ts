import type { Accessor } from './criteria.js';
import { CollectionError } from './errors.js';
import type { CollectionEntry, SortKey } from './types.js';

/** How to order items: by the value an accessor reads, or by a comparator, never both. */
export type SortDefinition<Item> =
	| {
			/** The text to show for it. */
			label: string;
			/** Reads the value to order by. */
			value: Accessor<Item, unknown>;
			/** Not allowed with `value`. */
			compare?: never;
	  }
	| {
			/** The text to show for it. */
			label: string;
			/** Orders two items. */
			compare: (a: Item, b: Item) => number;
			/** Not allowed with `compare`. */
			value?: never;
	  };

/** Sort definitions by id. */
export type SortDefinitions<Item> = Record<string, SortDefinition<Item>>;

/** Defines a sort by accessor or by comparator. */
export function sortBy<Item>(
	options:
		| { label: string; value: Accessor<Item, unknown> }
		| { label: string; compare: (a: Item, b: Item) => number }
): SortDefinition<Item> {
	if ('compare' in options) {
		return { label: options.label, compare: options.compare };
	}

	return { label: options.label, value: options.value };
}

/** Compares two values, putting nullish values last. */
export function compareValues(a: unknown, b: unknown): number {
	const aMissing = isMissing(a);
	const bMissing = isMissing(b);

	if (aMissing && bMissing) {
		return 0;
	}

	if (aMissing) {
		return 1;
	}

	if (bMissing) {
		return -1;
	}

	if (typeof a === 'number' && typeof b === 'number') {
		return orderOf(a, b);
	}

	if (a instanceof Date && b instanceof Date) {
		return orderOf(a.getTime(), b.getTime());
	}

	if (typeof a === 'boolean' && typeof b === 'boolean') {
		return orderOf(Number(a), Number(b));
	}

	const rankOrder = orderOf(rankOf(a), rankOf(b));

	return rankOrder !== 0 ? rankOrder : String(a).localeCompare(String(b));
}

/** Whether a sort definition exists for the id, ignoring inherited object keys. */
export function hasSort(definitions: SortDefinitions<any>, id: string): boolean {
	return Object.prototype.hasOwnProperty.call(definitions, id);
}

/** Throws `CollectionError` `unknown-sort` when a sort key has no sort definition. */
export function assertKnownSorts(
	keys: readonly SortKey[],
	definitions: SortDefinitions<any>
): void {
	for (const key of keys) {
		if (!hasSort(definitions, key.id)) {
			throw new CollectionError('unknown-sort', `Unknown sort "${key.id}".`);
		}
	}
}

/** Returns a sorted copy, chaining the keys in order and breaking ties by source index. Throws on an unknown id. */
export function sortEntries<Item>(
	entries: readonly CollectionEntry<Item>[],
	definitions: SortDefinitions<Item>,
	keys: readonly SortKey[]
): CollectionEntry<Item>[] {
	assertKnownSorts(keys, definitions);

	return [...entries].sort((a, b) => {
		for (const key of keys) {
			const order = compareByKey(a.item, b.item, definitions[key.id], key);

			if (order !== 0 && !Number.isNaN(order)) {
				return order;
			}
		}

		return a.index - b.index;
	});
}

/** Orders two numbers as -1, 0 or 1, which stays defined for infinities. */
function orderOf(a: number, b: number): number {
	if (a === b) {
		return 0;
	}

	return a < b ? -1 : 1;
}

/** The place of a value's type when values of different types meet: numbers, dates, booleans, then everything else as text. */
function rankOf(value: unknown): number {
	if (typeof value === 'number') {
		return 0;
	}

	if (value instanceof Date) {
		return 1;
	}

	return typeof value === 'boolean' ? 2 : 3;
}

/** Whether a value counts as missing for ordering: nullish, `NaN` or an invalid `Date`. */
function isMissing(value: unknown): boolean {
	return (
		value === null ||
		value === undefined ||
		(typeof value === 'number' && Number.isNaN(value)) ||
		(value instanceof Date && Number.isNaN(value.getTime()))
	);
}

/** Orders two items by one sort key, reversing present values for a descending key. */
function compareByKey<Item>(
	a: Item,
	b: Item,
	definition: SortDefinition<Item>,
	key: SortKey
): number {
	const direction = key.direction === 'descending' ? -1 : 1;

	if (definition.compare) {
		return direction * definition.compare(a, b);
	}

	return compareByAccessor(definition.value, a, b, direction);
}

/** Orders two items by the value an accessor reads, keeping missing values last whatever the direction. */
function compareByAccessor<Item>(
	accessor: Accessor<Item, unknown>,
	a: Item,
	b: Item,
	direction: number
): number {
	const aValue = accessor(a);
	const bValue = accessor(b);

	if (isMissing(aValue) || isMissing(bValue)) {
		return compareValues(aValue, bValue);
	}

	return direction * compareValues(aValue, bValue);
}
