import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountCollection,
	accounts,
	cleanupCollections,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import PaginationTestHost from './PaginationTestHost.svelte';

afterEach(cleanupCollections);

test('a collection drives the page, and a click assigns query.page', async () => {
	const onpagechange = vi.fn();
	const screen = await render(PaginationTestHost, { local: 40, onpagechange });

	await expect
		.element(screen.getByRole('button', { name: 'Page 1' }))
		.toHaveAttribute('aria-current', 'page');
	await screen.getByRole('button', { name: 'Page 3' }).click();
	await expect.element(screen.getByTestId('query')).toHaveTextContent('3/10');
	await expect
		.element(screen.getByRole('button', { name: 'Page 3' }))
		.toHaveAttribute('aria-current', 'page');
	expect(onpagechange).toHaveBeenCalledExactlyOnceWith({ page: 3, previousPage: 1 });
});

test('a collection with status, page sizes and its contract', async () => {
	const screen = await render(PaginationTestHost, {
		local: 40,
		status: true,
		pageSizes: [10, 25]
	});
	const nav = screen.getByRole('navigation', { name: 'Pagination' });
	const select = screen.getByRole('combobox', { name: 'Items per page' });

	await expect.element(screen.getByRole('status')).toHaveTextContent('Page 1 of 4');
	expectContract(nav.element(), 'pagination');
	expect(select.element().closest('[data-ui-pagination-page-size]')?.parentElement).toBe(
		nav.element()
	);
});

test('the status reads the shown result while a loader still runs', async () => {
	const { calls, loader, answer } = gatedLoader();
	const collection = accountCollection(loader);
	const onpagechange = vi.fn();

	await answer(0, { items: accounts.slice(0, 2), total: 6 });
	const screen = await render(PaginationTestHost, { collection, status: true, onpagechange });

	await screen.getByRole('button', { name: 'Page 2' }).click();
	expect(calls).toHaveLength(2);
	await expect
		.element(screen.getByRole('button', { name: 'Page 2' }))
		.toHaveAttribute('aria-current', 'page');
	await expect.element(screen.getByRole('status')).toHaveTextContent('Page 1 of 3');
	await answer(1, { items: accounts.slice(2), total: 6 });
	await expect.element(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
	expect(onpagechange).toHaveBeenCalledExactlyOnceWith({ page: 2, previousPage: 1 });
});

test('the status text gets the item range and total from the result', async () => {
	const status = vi.fn(() => 'text');

	await render(PaginationTestHost, { local: 25, status: true, labels: { status } });
	expect(status).toHaveBeenLastCalledWith({ page: 1, pages: 3, from: 1, to: 10, total: 25 });
});

test('the page-size select lists the sizes, the current size and All, in order', async () => {
	const screen = await render(PaginationTestHost, {
		local: 50,
		pageSize: 5,
		pageSizes: [Infinity, 25, 10],
		labels: { allItems: 'Alla' }
	});
	const select = screen.getByRole('combobox').element() as HTMLSelectElement;

	expect([...select.options].map((option) => option.textContent)).toEqual([
		'5',
		'10',
		'25',
		'Alla'
	]);
	expect(select.value).toBe('5');
});

test('choosing a size sets it, returns to page 1 and reports the move', async () => {
	const onpagechange = vi.fn();
	const screen = await render(PaginationTestHost, {
		local: 40,
		pageSize: 10,
		pageSizes: [10, 25],
		onpagechange
	});

	await screen.getByRole('button', { name: 'Page 3' }).click();
	onpagechange.mockClear();
	await userEvent.selectOptions(screen.getByRole('combobox'), '25');
	await expect.element(screen.getByTestId('query')).toHaveTextContent('1/25');
	expect(onpagechange).toHaveBeenCalledExactlyOnceWith({ page: 1, previousPage: 3 });
	await userEvent.selectOptions(screen.getByRole('combobox'), '10');
	await expect.element(screen.getByTestId('query')).toHaveTextContent('1/10');
	expect(onpagechange).toHaveBeenCalledTimes(1);
});

test('the All option sets a page size of Infinity and round-trips', async () => {
	const screen = await render(PaginationTestHost, {
		local: 30,
		pageSizes: [10, Infinity]
	});
	const select = screen.getByRole('combobox');

	await userEvent.selectOptions(select, 'All');
	await expect.element(screen.getByTestId('query')).toHaveTextContent('1/Infinity');
	expect((select.element() as HTMLSelectElement).selectedOptions[0]?.textContent).toBe('All');
	await expect.element(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
	await userEvent.selectOptions(select, '10');
	await expect.element(screen.getByTestId('query')).toHaveTextContent('1/10');
});

test('pageSizes needs a collection and disabled disables the select', async () => {
	const standalone = await render(PaginationTestHost, { pages: 3, pageSizes: [10, 25] });

	expect(standalone.getByRole('combobox').all()).toHaveLength(0);

	const screen = await render(PaginationTestHost, { local: 30, pageSizes: [10], disabled: true });

	await expect.element(screen.getByRole('combobox')).toBeDisabled();
});

test('a change the app makes to the page does not report', async () => {
	const onpagechange = vi.fn();
	const collection = accountCollection(() =>
		Promise.resolve({ items: accounts.slice(0, 2), total: 6 })
	);
	const screen = await render(PaginationTestHost, { collection, onpagechange });

	collection.query.page = 2;
	await expect.element(screen.getByTestId('query')).toHaveTextContent('2/2');
	await expect
		.element(screen.getByRole('button', { name: 'Page 2' }))
		.toHaveAttribute('aria-current', 'page');
	expect(onpagechange).not.toHaveBeenCalled();
});

test('a form reset that rewrites the size in use neither changes nor reports the page', async () => {
	const onpagechange = vi.fn();
	const screen = await render(PaginationTestHost, {
		local: 40,
		pageSize: 10,
		pageSizes: [10, 25],
		inForm: true,
		onpagechange
	});

	await screen.getByRole('button', { name: 'Page 3' }).click();
	onpagechange.mockClear();
	await screen.getByRole('button', { name: 'Reset' }).click();
	await new Promise((resolve) => setTimeout(resolve, 50));
	await expect.element(screen.getByTestId('query')).toHaveTextContent('3/10');
	expect(onpagechange).not.toHaveBeenCalled();
});

test('choosing a size reports the page the model had, while the first load is pending', async () => {
	const { loader } = gatedLoader();
	const collection = accountCollection(loader, { initial: { page: 3 } });
	const onpagechange = vi.fn();
	const screen = await render(PaginationTestHost, {
		collection,
		pageSizes: [2, 10],
		onpagechange
	});

	await userEvent.selectOptions(screen.getByRole('combobox'), '10');
	await expect.element(screen.getByTestId('query')).toHaveTextContent('1/10');
	expect(onpagechange).toHaveBeenCalledExactlyOnceWith({ page: 1, previousPage: 3 });
});
