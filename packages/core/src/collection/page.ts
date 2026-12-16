import { CollectionError } from './errors.js';
import type { CollectionEntry, CollectionResult } from './types.js';

/** Throws `CollectionError` `invalid-page` unless the page is a positive safe integer. */
export function assertPage(page: number): void {
	if (!Number.isSafeInteger(page) || page < 1) {
		throw new CollectionError('invalid-page', `Page must be a positive safe integer, got ${page}.`);
	}
}

/** Throws `CollectionError` `invalid-page-size` unless the size is a positive safe integer or `Infinity`. */
export function assertPageSize(pageSize: number): void {
	if (pageSize !== Infinity && (!Number.isSafeInteger(pageSize) || pageSize < 1)) {
		throw new CollectionError(
			'invalid-page-size',
			`Page size must be a positive safe integer or Infinity, got ${pageSize}.`
		);
	}
}

/** The number of pages for a total, at least 1. Throws `invalid-page-size` for a bad size and `invalid-response` unless the total is a non-negative integer. */
export function pageCount(total: number, pageSize: number): number {
	assertPageSize(pageSize);

	if (!Number.isInteger(total) || total < 0) {
		throw new CollectionError(
			'invalid-response',
			`Total must be a non-negative integer, got ${total}.`
		);
	}

	return Math.max(1, Math.ceil(total / pageSize));
}

/** Puts a page between 1 and the number of pages. A fractional page is rounded down, and a page that is not finite becomes 1. Throws `invalid-page` unless `pages` is a positive integer. */
export function clampPage(page: number, pages: number): number {
	assertPage(pages);

	if (!Number.isFinite(page)) {
		return 1;
	}

	return Math.min(Math.max(Math.floor(page), 1), pages);
}

/** The zero-based index of a page's first item: 0 for every page when the page size is `Infinity` ("show all"). */
export function pageOffset(page: number, pageSize: number): number {
	return pageSize === Infinity ? 0 : (page - 1) * pageSize;
}

/** Describes the shown page, where `entries` are already the entries of that page. Throws like `pageCount` for a bad total or page size. */
export function pageResult<Item>(
	entries: CollectionEntry<Item>[],
	total: number,
	page: number,
	pageSize: number
): CollectionResult<Item> {
	const pages = pageCount(total, pageSize);
	const shownPage = clampPage(page, pages);
	const from = entries.length === 0 ? 0 : pageOffset(shownPage, pageSize) + 1;
	const to = entries.length === 0 ? 0 : from + entries.length - 1;

	return { entries, total, page: shownPage, pageSize, pages, from, to };
}

/** The page numbers a pager shows, with `'gap'` where pages are skipped. Throws `invalid-page` unless `pages` is a positive integer. */
export function pageItems(
	page: number,
	pages: number,
	options?: { siblings?: number; boundaries?: number }
): (number | 'gap')[] {
	assertPage(pages);

	const shown = shownPages(
		clampPage(page, pages),
		pages,
		wholeCount(options?.siblings, 1),
		wholeCount(options?.boundaries, 1)
	);
	const items: (number | 'gap')[] = [];
	let previous: number | undefined = undefined;

	for (const number of shown) {
		if (previous !== undefined && number - previous === 2) {
			items.push(previous + 1);
		} else if (previous !== undefined && number - previous > 2) {
			items.push('gap');
		}

		items.push(number);
		previous = number;
	}

	return items;
}

/** The sorted page numbers to show: both boundaries and the siblings around the current page. */
function shownPages(
	current: number,
	pages: number,
	siblings: number,
	boundaries: number
): number[] {
	const numbers = new Set<number>();
	const edge = Math.min(boundaries, pages);

	for (let number = 1; number <= edge; number++) {
		numbers.add(number);
	}

	for (let number = pages - edge + 1; number <= pages; number++) {
		numbers.add(number);
	}

	for (
		let number = Math.max(1, current - siblings);
		number <= Math.min(pages, current + siblings);
		number++
	) {
		numbers.add(number);
	}

	return [...numbers].sort((a, b) => a - b);
}

/** A non-negative whole number, or the fallback when the value is missing or not finite. */
function wholeCount(value: number | undefined, fallback: number): number {
	return Math.max(0, Math.floor(Number.isFinite(value) ? (value as number) : fallback));
}
