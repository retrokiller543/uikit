/** One step of a {@link Breadcrumbs} trail. Extend it with your own fields; the templates receive the whole item. */
export type BreadcrumbItem = {
	/** Stable, non-empty, unique identity, used for keyed rendering and to name the current item. */
	id: string;
	/** Visible text, used when no `item` template is given. */
	label: string;
	/** Link destination. Breadcrumbs does not infer or resolve routes. Without one the step is plain text. */
	href?: string;
	/**
	 * Declares the current page. When no item does, the last one is current. At most one item may.
	 * @default false
	 */
	current?: boolean;
};

/** What the `item` template receives about the step it renders. */
export type BreadcrumbItemContext<Id extends string = string> = {
	/** The item's `id`. */
	id: Id;
	/** Zero-based position in the trail. */
	index: number;
	/** Number of items in the trail. */
	count: number;
	/** Whether this item is the current page. */
	current: boolean;
};

/** What the `separator` template receives about the gap it renders. */
export type BreadcrumbSeparatorContext<Item extends BreadcrumbItem = BreadcrumbItem> = {
	/** Zero-based position of the separator: 0 sits between the first and second items. */
	index: number;
	/** The item before the separator. */
	previousItem: Item;
	/** The item after the separator. */
	nextItem: Item;
};

/**
 * Checks a trail and returns the id of its current item: the one marked `current`, else the last.
 * Throws on a blank or duplicate id and on more than one current item.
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
