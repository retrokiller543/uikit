import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import PaginationTestHost from './PaginationTestHost.svelte';

const href = (page: number) => `#page-${page}`;

test('href renders links, with aria-disabled ends that have no href', async () => {
	const screen = await render(PaginationTestHost, { pages: 4, href });
	const nav = screen.getByRole('navigation');
	const previous = nav.element().querySelector('[data-ui-pagination-previous]')!;
	const next = nav.element().querySelector('[data-ui-pagination-next]')!;

	expect(nav.element().querySelectorAll('button')).toHaveLength(0);
	expect(previous.tagName).toBe('A');
	expect(previous).not.toHaveAttribute('href');
	expect(previous).toHaveAttribute('aria-disabled', 'true');
	expect(previous).toHaveAttribute('data-disabled');
	expect(next).toHaveAttribute('href', '#page-2');
	expect(next).not.toHaveAttribute('aria-disabled');
	await expect
		.element(screen.getByRole('link', { name: 'Page 3' }))
		.toHaveAttribute('href', '#page-3');
	await expect
		.element(screen.getByRole('link', { name: 'Page 1' }))
		.toHaveAttribute('aria-current', 'page');
	expectContract(nav.element(), 'pagination');
});

test('the last page disables Next as a link', async () => {
	const screen = await render(PaginationTestHost, { pages: 3, initialPage: 3, href });
	const next = screen.getByRole('navigation').element().querySelector('[data-ui-pagination-next]')!;

	expect(next).not.toHaveAttribute('href');
	expect(next).toHaveAttribute('aria-disabled', 'true');
});

test('disabled leaves no link with an href', async () => {
	const screen = await render(PaginationTestHost, {
		pages: 3,
		initialPage: 2,
		href,
		disabled: true
	});
	const links = screen.getByRole('navigation').element().querySelectorAll('a');

	expect(links.length).toBeGreaterThan(0);
	for (const link of links) {
		expect(link).not.toHaveAttribute('href');
		expect(link).toHaveAttribute('aria-disabled', 'true');
		expect(link).toHaveAttribute('data-disabled');
	}
});

test('a link click leaves the page and onpagechange alone', async () => {
	const onpagechange = vi.fn();
	const screen = await render(PaginationTestHost, { pages: 4, href, onpagechange });

	await screen.getByRole('link', { name: 'Page 3' }).click();
	await screen.getByRole('link', { name: 'Page 1' }).click();
	await expect.element(screen.getByTestId('page')).toHaveTextContent('1');
	expect(onpagechange).not.toHaveBeenCalled();
});

test('a disabled link keeps the link role and a name', async () => {
	const screen = await render(PaginationTestHost, { pages: 4, initialPage: 2, href });

	await expect.element(screen.getByRole('link', { name: 'Next' })).not.toHaveAttribute('role');
	await expect.element(screen.getByRole('link', { name: 'Previous' })).not.toHaveAttribute('role');

	const off = await render(PaginationTestHost, { pages: 4, href, disabled: true });

	await expect.element(off.getByRole('link', { name: 'Previous', disabled: true })).toBeVisible();
	await expect.element(off.getByRole('link', { name: 'Page 2', disabled: true })).toBeVisible();
});

test('only a disabled link has an explicit role', async () => {
	const screen = await render(PaginationTestHost, { pages: 4, href });
	const nav = screen.getByRole('navigation').element();

	expect(nav.querySelector('[data-ui-pagination-previous]')).toHaveAttribute('role', 'link');
	expect(nav.querySelector('[data-ui-pagination-next]')).not.toHaveAttribute('role');
	expect(nav.querySelector('[data-ui-pagination-page]')).not.toHaveAttribute('role');
});
