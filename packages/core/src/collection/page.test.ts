import { describe, expect, it } from 'vitest';
import {
	assertPage,
	assertPageSize,
	clampPage,
	pageCount,
	pageItems,
	pageOffset,
	pageResult
} from './page.js';
import { entriesOf, errorCodeOf } from './test-helpers.fixtures.js';

describe('pageItems', () => {
	it('shows a single page', () => {
		const items = pageItems(1, 1);

		expect(items).toEqual([1]);
	});

	it('shows a gap after the first siblings', () => {
		const items = pageItems(1, 5);

		expect(items).toEqual([1, 2, 'gap', 5]);
	});

	it('shows a gap on both sides of the current page', () => {
		const items = pageItems(5, 10);

		expect(items).toEqual([1, 'gap', 4, 5, 6, 'gap', 10]);
	});

	it('puts the missing number when a gap would hide only one page', () => {
		const items = pageItems(4, 10);

		expect(items).toEqual([1, 2, 3, 4, 5, 'gap', 10]);
	});

	it('shows the first pages without a leading gap', () => {
		const items = pageItems(3, 10);

		expect(items).toEqual([1, 2, 3, 4, 'gap', 10]);
	});

	it('shows the last pages without a trailing gap', () => {
		const items = pageItems(10, 10);

		expect(items).toEqual([1, 'gap', 9, 10]);
	});

	it('clamps a page past the last page', () => {
		const items = pageItems(12, 10);

		expect(items).toEqual(pageItems(10, 10));
	});

	it('shows every page when there are few', () => {
		const items = pageItems(2, 3);

		expect(items).toEqual([1, 2, 3]);
	});
});

describe('pageCount', () => {
	it('is 1 for an empty total', () => {
		const pages = pageCount(0, 20);

		expect(pages).toBe(1);
	});

	it('rounds a partial last page up', () => {
		const pages = pageCount(41, 20);

		expect(pages).toBe(3);
	});

	it('is 1 for an infinite page size', () => {
		const pages = pageCount(5, Infinity);

		expect(pages).toBe(1);
	});
});

describe('assertPage', () => {
	it('rejects zero with invalid-page', () => {
		const code = errorCodeOf(() => assertPage(0));

		expect(code).toBe('invalid-page');
	});

	it('rejects a page that is not a safe integer with invalid-page', () => {
		const code = errorCodeOf(() => assertPage(1e20));

		expect(code).toBe('invalid-page');
	});

	it('rejects a fraction with invalid-page', () => {
		const code = errorCodeOf(() => assertPage(1.5));

		expect(code).toBe('invalid-page');
	});
});

describe('assertPageSize', () => {
	it('rejects zero with invalid-page-size', () => {
		const code = errorCodeOf(() => assertPageSize(0));

		expect(code).toBe('invalid-page-size');
	});

	it('rejects a negative size with invalid-page-size', () => {
		const code = errorCodeOf(() => assertPageSize(-1));

		expect(code).toBe('invalid-page-size');
	});

	it('rejects a size beyond the safe integers with invalid-page-size', () => {
		const code = errorCodeOf(() => assertPageSize(1e20));

		expect(code).toBe('invalid-page-size');
	});

	it('accepts the largest safe size', () => {
		expect(() => assertPageSize(Number.MAX_SAFE_INTEGER)).not.toThrow();
	});

	it('accepts an infinite page size', () => {
		expect(() => assertPageSize(Infinity)).not.toThrow();
	});
});

describe('pageResult', () => {
	it('describes an empty total as page 1 of 1 with no position', () => {
		const result = pageResult([], 0, 1, 20);

		expect(result).toMatchObject({ total: 0, pages: 1, from: 0, to: 0 });
	});
});

describe('clampPage', () => {
	it('puts a page below 1 on 1 and a page above the count on the last page', () => {
		expect(clampPage(0, 5)).toBe(1);
		expect(clampPage(9, 5)).toBe(5);
		expect(clampPage(3, 5)).toBe(3);
	});
});

describe('pageResult with an infinite page size', () => {
	it('shows every entry on one page', () => {
		const entries = entriesOf([0, 1, 2]);

		const result = pageResult(entries, 3, 4, Infinity);

		expect(result).toMatchObject({ page: 1, pages: 1, from: 1, to: 3 });
	});
});

describe('pageItems with custom options', () => {
	it('widens the siblings around the current page', () => {
		const items = pageItems(10, 20, { siblings: 2, boundaries: 1 });

		expect(items).toEqual([1, 'gap', 8, 9, 10, 11, 12, 'gap', 20]);
	});

	it('widens the boundaries at both ends', () => {
		const items = pageItems(10, 20, { siblings: 0, boundaries: 2 });

		expect(items).toEqual([1, 2, 'gap', 10, 'gap', 19, 20]);
	});
});

describe('pageResult with no entries on a page', () => {
	it('reports from and to as 0 even when the total is positive', () => {
		const result = pageResult([], 50, 3, 20);

		expect(result).toMatchObject({ total: 50, from: 0, to: 0 });
	});
});

describe('pageItems option normalisation', () => {
	it('treats a negative siblings count as 0 and keeps the current page', () => {
		const items = pageItems(5, 10, { siblings: -1 });

		expect(items).toEqual([1, 'gap', 5, 'gap', 10]);
	});

	it('floors a fractional siblings count', () => {
		const items = pageItems(5, 10, { siblings: 1.5 });

		expect(items).toEqual([1, 'gap', 4, 5, 6, 'gap', 10]);
	});

	it('uses the default for a non-finite count', () => {
		const items = pageItems(5, 10, { siblings: NaN, boundaries: Infinity });

		expect(items).toEqual(pageItems(5, 10));
	});

	it('treats negative boundaries as 0', () => {
		const items = pageItems(5, 10, { boundaries: -2 });

		expect(items).toEqual([4, 5, 6]);
	});
});

describe('pageCount with a bad page size', () => {
	it('rejects zero with invalid-page-size', () => {
		const code = errorCodeOf(() => pageCount(10, 0));

		expect(code).toBe('invalid-page-size');
	});
});

describe('pageItems and clampPage with unusual numbers', () => {
	it('rejects pages that are not a positive integer', () => {
		expect(errorCodeOf(() => pageItems(1, Infinity))).toBe('invalid-page');
		expect(errorCodeOf(() => pageItems(1, NaN))).toBe('invalid-page');
		expect(errorCodeOf(() => pageItems(1, 1e20))).toBe('invalid-page');
	});

	it('shows pages 1 to 10 for a huge siblings count', () => {
		const items = pageItems(5, 10, { siblings: 1e9 });

		expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
	});

	it('treats a NaN page as page 1', () => {
		expect(clampPage(NaN, 5)).toBe(1);
		expect(pageItems(NaN, 5)).toEqual([1, 2, 'gap', 5]);
	});
});

describe('clampPage with a fractional page', () => {
	it('rounds down', () => {
		expect(clampPage(2.5, 10)).toBe(2);
		expect(pageItems(2.5, 10)).toEqual(pageItems(2, 10));
	});
});

describe('a bad total', () => {
	it('is rejected by pageCount with invalid-response', () => {
		expect(errorCodeOf(() => pageCount(NaN, 20))).toBe('invalid-response');
		expect(errorCodeOf(() => pageCount(Infinity, 20))).toBe('invalid-response');
		expect(errorCodeOf(() => pageCount(-1, 20))).toBe('invalid-response');
	});

	it('is rejected by pageResult with invalid-response', () => {
		expect(errorCodeOf(() => pageResult([], NaN, 1, 20))).toBe('invalid-response');
	});
});

describe('clampPage with a bad page count', () => {
	it('rejects zero pages with invalid-page', () => {
		expect(errorCodeOf(() => clampPage(3, 0))).toBe('invalid-page');
	});
});

describe('pageOffset', () => {
	it.each([
		['the first page', 1, 10, 0],
		['a later page', 3, 10, 20],
		['a page of all items', 4, Infinity, 0]
	])('is the index of the first item of %s', (_name, page, pageSize, expected) => {
		const offset = pageOffset(page, pageSize);

		expect(offset).toBe(expected);
	});
});
