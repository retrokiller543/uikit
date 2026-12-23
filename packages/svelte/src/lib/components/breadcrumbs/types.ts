import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';
import type {
	BreadcrumbItem,
	BreadcrumbItemContext,
	BreadcrumbSeparatorContext
} from '@tosic/uikit-core/markup';

export type { BreadcrumbItem, BreadcrumbItemContext, BreadcrumbSeparatorContext };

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
