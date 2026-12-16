import type { CollectionStatus } from './types.js';

/** Whether a collection is loading or refreshing, so the view that shows it is busy. */
export function isBusy(status: CollectionStatus): boolean {
	return status === 'loading' || status === 'refreshing';
}

/** Whether a view shows its empty state: nothing in the page, and the collection is not loading or failed. */
export function showsEmpty(entryCount: number, status: CollectionStatus): boolean {
	return entryCount === 0 && (status === 'ready' || status === 'refreshing');
}
