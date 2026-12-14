import type { HTMLAttributes } from 'svelte/elements';
import type { Collection } from '../../collection/types.js';

/** The texts and accessible names of Pagination's parts. A partial set is merged over the English defaults. */
export type PaginationLabels = {
	/**
	 * The accessible name of the `nav` element.
	 * @default 'Pagination'
	 */
	nav: string;
	/**
	 * The visible text and accessible name of the previous-page control.
	 * @default 'Previous'
	 */
	previous: string;
	/**
	 * The visible text and accessible name of the next-page control.
	 * @default 'Next'
	 */
	next: string;
	/**
	 * The accessible name of a numbered page item, given its one-based page number.
	 * @default 'Page 2' for page 2
	 */
	page: (page: number) => string;
	/**
	 * The status text, given the current one-based page, the number of pages, the first and last
	 * item shown on the page, and the total number of items. Standalone Pagination has no item
	 * count, so `from`, `to` and `total` are 0 there.
	 * @default 'Page 2 of 5' for page 2 of 5 pages
	 */
	status: (state: {
		page: number;
		pages: number;
		from: number;
		to: number;
		total: number;
	}) => string;
	/**
	 * The accessible name of the page-size select.
	 * @default 'Items per page'
	 */
	pageSize: string;
	/**
	 * The text of the page-size option that shows every item (a size of `Infinity`). Other sizes
	 * show their number.
	 * @default 'All'
	 */
	allItems: string;
};

/** What {@link Pagination} reports when the page changes. */
export type PaginationPageChange = {
	/** The one-based page now shown. */
	page: number;
	/**
	 * The one-based page before the change. After a page-size change it is the page the collection's
	 * query had, which can be past the last page shown.
	 */
	previousPage: number;
};

/** Props every {@link Pagination} takes, with or without a collection. */
export type PaginationBaseProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
	/**
	 * The number of page items shown on each side of the current page.
	 * @default 1
	 */
	siblings?: number;
	/**
	 * The number of page items shown at each end of the page list.
	 * @default 1
	 */
	boundaries?: number;
	/**
	 * Shows the status text, such as "Page 2 of 5".
	 * @default false
	 */
	status?: boolean;
	/**
	 * Shows a page-size select with these sizes, each a positive safe integer or `Infinity`, which
	 * shows every item. Choosing any other size throws a `CollectionError` with code
	 * `invalid-page-size`. It takes effect only with a `collection`, and choosing a size returns to
	 * page 1. The select always shows the collection's real page size, adding it to the sizes when
	 * they lack it.
	 */
	pageSizes?: readonly number[];
	/**
	 * Renders each page as a link to the URL this returns, in place of a button. The links do not
	 * change the page themselves, so navigation is left to the app, which drives an external source.
	 * The page-size select still changes the collection: choosing a size sets its page to 1 and calls
	 * `onpagechange` when the page was another one.
	 */
	href?: (page: number) => string;
	/**
	 * Disables every control.
	 * @default false
	 */
	disabled?: boolean;
	/** The texts and accessible names of Pagination's parts. A partial set is merged over the English defaults. */
	labels?: Partial<PaginationLabels>;
	/** Called after the page changes, with the new and the previous page. */
	onpagechange?: (change: PaginationPageChange) => void;
};

/** Pagination driven by a collection: its page and page size are read and written through the model. */
export type PaginationCollectionProps = {
	/**
	 * The collection to page. Its page and page size are read and written through the
	 * model, so `page` and `pages` must not be passed. `pageSizes` takes effect only with a
	 * collection, because standalone mode has no page size.
	 */
	collection: Collection<any, any, any>;
	/** Not available with a collection: the page follows `collection.query.page`. */
	page?: never;
	/** Not available with a collection: the page count comes from `collection.result`. */
	pages?: never;
};

/** Standalone Pagination: the app supplies the current page and the page count. */
export type PaginationStandaloneProps = {
	/** Not available in standalone mode: pass `pages` and `page` instead. */
	collection?: never;
	/**
	 * The current one-based page, bindable. A value outside 1 to `pages` shows the nearest page, a
	 * fraction is rounded down, and `NaN` or an infinite value shows page 1. The bound value changes
	 * only when the user moves.
	 * @default 1
	 */
	page?: number;
	/**
	 * The number of pages, a positive safe integer. Pagination throws a `CollectionError` with code
	 * `invalid-page` for any other number, such as 0, a fraction or one above
	 * `Number.MAX_SAFE_INTEGER`.
	 */
	pages: number;
};

/**
 * Props of {@link Pagination}. Pass either a `collection` (its page and page size are then driven by
 * the model) or a standalone `page` with `pages`. `class` and every other attribute go to the
 * `<nav>`.
 */
export type PaginationProps = PaginationBaseProps &
	(PaginationCollectionProps | PaginationStandaloneProps);
