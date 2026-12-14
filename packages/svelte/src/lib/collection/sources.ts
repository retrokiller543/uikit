import type { ExternalSource, LocalSource } from './types.js';

/** Marks a getter of items as a local source: the collection filters, sorts and pages it. */
export function localSource<Item>(items: () => readonly Item[]): LocalSource<Item> {
	return { kind: 'local', items };
}

/** Marks options as an external source: an owner answers each query and calls `reconcile`. */
export function externalSource<Item, Query>(
	options: Omit<ExternalSource<Item, Query>, 'kind'>
): ExternalSource<Item, Query> {
	return { kind: 'external', ...options };
}
