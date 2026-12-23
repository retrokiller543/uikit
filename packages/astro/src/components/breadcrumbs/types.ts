import type { HTMLAttributes } from 'astro/types';
import type {
	AccessibleName,
	BreadcrumbItem,
	BreadcrumbItemContext,
	BreadcrumbSeparatorContext
} from '@tosic/uikit-core/markup';
import type { OwnedAttributes } from '../../internal/owned.js';
import type { Template } from '../../internal/template.js';

export type { BreadcrumbItem, BreadcrumbItemContext, BreadcrumbSeparatorContext };

/** The props of an `item` template: the item itself, and where it stands in the trail. */
export type BreadcrumbItemTemplateProps<Item extends BreadcrumbItem = BreadcrumbItem> = {
	/** The item to show, extra fields included. */
	item: Item;
} & BreadcrumbItemContext<Item['id']>;

/**
 * Props of {@link Breadcrumbs}. Other attributes, `class` included, go to the `<nav>`. One of
 * `aria-label` and `aria-labelledby` names it.
 */
export type BreadcrumbsProps<Item extends BreadcrumbItem = BreadcrumbItem> = Omit<
	HTMLAttributes<'nav'>,
	'role' | 'aria-label' | 'aria-labelledby'
> &
	OwnedAttributes<'aria-current'> &
	AccessibleName & {
		/** The trail, in order. Ids must be non-empty and unique, and at most one item may be `current`. */
		items: readonly Item[];
		/** Renders one step's contents inside its link or text, in place of `item.label`. */
		item?: Template<BreadcrumbItemTemplateProps<NoInfer<Item>>>;
		/** Renders the decorative content between two steps, in place of `/`. */
		separator?: Template<BreadcrumbSeparatorContext<NoInfer<Item>>>;
	};
