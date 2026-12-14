import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import PaginationTestHost from './PaginationTestHost.svelte';

test('the server renders the nav, the current page and the status', () => {
	const { body } = render(PaginationTestHost, {
		props: { pages: 10, initialPage: 3, status: true }
	});

	expect(body).toMatch(/<nav aria-label="Pagination"[^>]*data-ui-pagination/);
	expect(body).toMatch(/aria-label="Page 3" aria-current="page"/);
	expect(body).toMatch(/data-ui-pagination-gap/);
	expect(body).toMatch(/role="status"[^>]*>Page 3 of 10/);
	expect(body).not.toContain('<select');
});

test('the server renders links with no href on a disabled end', () => {
	const { body } = render(PaginationTestHost, {
		props: { pages: 3, href: (page: number) => `/items?page=${page}` }
	});

	expect(body).toContain('href="/items?page=2"');
	expect(body).toMatch(/<a data-ui-pagination-previous[^>]*aria-disabled="true"/);
	expect(body).not.toMatch(/<a data-ui-pagination-previous[^>]*href=/);
});

test('the server renders a collection page, its status and the page-size select', () => {
	const { body } = render(PaginationTestHost, {
		props: { local: 25, status: true, pageSizes: [10, 25] }
	});

	expect(body).toMatch(/role="status"[^>]*>Page 1 of 3/);
	expect(body).toContain('data-ui-pagination-page-size');
	expect(body).toContain('>25</option>');
});
