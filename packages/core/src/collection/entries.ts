import { CollectionError } from './errors.js';
import type { CollectionEntry, CollectionKey } from './types.js';

/** Builds entries from items, validating keys. Throws `CollectionError` for an invalid or duplicate key. */
export function createEntries<Item>(
	items: readonly Item[],
	key: (item: Item, index: number) => CollectionKey,
	offset = 0
): CollectionEntry<Item>[] {
	const seen = new Set<CollectionKey>();
	const entries: CollectionEntry<Item>[] = [];

	for (const [position, item] of items.entries()) {
		const index = offset + position;
		const itemKey = key(item, index);

		assertValidKey(itemKey, index);

		if (seen.has(itemKey)) {
			throw new CollectionError(
				'duplicate-key',
				`Duplicate key ${String(itemKey)} at index ${index}.`
			);
		}

		seen.add(itemKey);
		entries.push({ item, key: itemKey, index });
	}

	return entries;
}

function assertValidKey(key: unknown, index: number): void {
	const valid =
		typeof key === 'string' ? key.trim() !== '' : typeof key === 'number' && Number.isFinite(key);

	if (!valid) {
		throw new CollectionError(
			'invalid-key',
			`Invalid key at index ${index}: keys must be non-blank strings or finite numbers.`
		);
	}
}
