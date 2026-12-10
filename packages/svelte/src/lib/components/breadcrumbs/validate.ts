import type { BreadcrumbItem } from './types.js';

/**
 * Checks a trail and returns the id of its current item: the one marked `current`, else the last.
 * Throws on a blank or duplicate id and on more than one current item. Internal.
 */
export function resolveCurrentId(
	items: readonly Pick<BreadcrumbItem, 'id' | 'current'>[]
): string | undefined {
	const ids = new Set<string>();
	let currentId: string | undefined;
	let currentCount = 0;

	for (const [index, item] of items.entries()) {
		if (item.id.trim() === '') {
			throw new Error(`Breadcrumbs item at index ${index} must have a non-empty id.`);
		}
		if (ids.has(item.id)) throw new Error(`Breadcrumbs item id "${item.id}" must be unique.`);

		ids.add(item.id);
		if (item.current) {
			currentId = item.id;
			currentCount += 1;
		}
	}

	if (currentCount > 1) {
		throw new Error(`Breadcrumbs accepts at most one current item; received ${currentCount}.`);
	}

	return currentId ?? items.at(-1)?.id;
}
