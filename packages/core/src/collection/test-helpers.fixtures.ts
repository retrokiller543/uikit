import type { CollectionErrorCode } from './errors.js';
import type { CollectionEntry, CollectionQuery } from './types.js';

/** Runs a function and returns the code of the `CollectionError` it throws, or `undefined` when it does not throw. */
export function errorCodeOf(run: () => unknown): CollectionErrorCode | undefined {
	try {
		run();
	} catch (error) {
		return (error as { code?: CollectionErrorCode }).code;
	}

	return undefined;
}

/** A query with no criteria, no sort, page 1 and a page size of 20, with overrides applied. */
export function queryOf(overrides: Partial<CollectionQuery> = {}): CollectionQuery {
	return { criteria: {}, sort: [], page: 1, pageSize: 20, ...overrides };
}

/** Wraps items as entries keyed and indexed by their position. */
export function entriesOf<Item>(items: readonly Item[]): CollectionEntry<Item>[] {
	return items.map((item, index) => ({ item, key: index, index }));
}
