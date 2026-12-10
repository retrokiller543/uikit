import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';

/** One step of a {@link Breadcrumbs} trail. Extend it with your own fields; the snippets receive the whole item. */
export type BreadcrumbItem = {
	/** Stable, non-empty, unique identity, used for keyed rendering and to name the current item. */
	id: string;
	/** Visible text, used when no `item` snippet is given. */
	label: string;
	/** Link destination. Breadcrumbs does not infer or resolve routes. Without one the step is plain text. */
	href?: string;
	/**
	 * Declares the current page. When no item does, the last one is current. At most one item may.
	 * @default false
	 */
	current?: boolean;
};

/** What the `item` snippet receives about the step it renders. */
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

/** What the `separator` snippet receives about the gap it renders. */
export type BreadcrumbSeparatorContext<Item extends BreadcrumbItem = BreadcrumbItem> = {
	/** Zero-based position of the separator: 0 sits between the first and second items. */
	index: number;
	/** The item before the separator. */
	previousItem: Item;
	/** The item after the separator. */
	nextItem: Item;
};

/** The `item` snippet of {@link Breadcrumbs}. */
export type BreadcrumbItemSnippet<Item extends BreadcrumbItem = BreadcrumbItem> = Snippet<
	[Item, BreadcrumbItemContext<Item['id']>]
>;

/** The `separator` snippet of {@link Breadcrumbs}. */
export type BreadcrumbSeparatorSnippet<Item extends BreadcrumbItem = BreadcrumbItem> = Snippet<
	[BreadcrumbSeparatorContext<Item>]
>;

/** The data a {@link Breadcrumbs} renders. */
type BreadcrumbsSource<Items extends readonly BreadcrumbItem[]> = {
	/** The trail, in order. Ids must be non-empty and unique, and at most one item may be `current`. */
	items: Items;
};

/** How a {@link Breadcrumbs} lets a consumer customize its steps. */
type BreadcrumbsTemplates<Item extends BreadcrumbItem> = {
	/** Renders one step's contents inside its link or text, in place of `item.label`. */
	item?: BreadcrumbItemSnippet<Item>;
	/** Renders the decorative content between two steps, in place of `/`. */
	separator?: BreadcrumbSeparatorSnippet<Item>;
};

/** Props of {@link Breadcrumbs}. Other attributes, `class` included, go to the `<nav>`. */
export type BreadcrumbsProps<Items extends readonly BreadcrumbItem[] = readonly BreadcrumbItem[]> =
	Omit<
		HTMLAttributes<HTMLElement>,
		'children' | 'role' | 'aria-current' | 'aria-label' | 'aria-labelledby'
	> &
		AccessibleName &
		DataDrivenAuthoring<BreadcrumbsSource<Items>, BreadcrumbsTemplates<Items[number]>>;
