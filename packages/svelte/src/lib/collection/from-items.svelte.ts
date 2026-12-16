import type { CollectionKey, SortDefinitions } from '@tosic/uikit-core/collection';
import { createCollection } from './collection.svelte.js';
import type { Collection, SelectionOptions } from './types.js';
import { localSource } from './sources.js';

/**
 * Creates a collection over the items a getter returns, filtered, sorted and shown in one page.
 * It is a local source that shows one page by default, holding every item that matches; setting
 * `query.pageSize` pages it.
 * @param options - The items getter, the key of each item, the sorts the collection can order by and the selection.
 */
export function createItemsCollection<Item>(options: {
	/** Returns the items. The collection follows whatever array the getter returns. */
	items: () => readonly Item[];
	/** Reads the unique key of an item. */
	key: (item: Item, index: number) => CollectionKey;
	/** The sorts the collection can order by, by id. */
	sort?: SortDefinitions<Item>;
	/** Turns on selection of the shown page's items; see {@link Collection.selection}. */
	selection?: SelectionOptions<Item>;
}): Collection<Item, {}, SortDefinitions<Item>> {
	return createCollection({
		key: options.key,
		source: localSource(options.items),
		sort: options.sort,
		selection: options.selection,
		pageSize: Infinity
	});
}
