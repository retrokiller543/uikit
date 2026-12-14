import { afterEach, expect, test } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'vitest-browser-svelte';
import {
	accountCollection,
	type Account,
	accounts,
	cleanupCollections,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import TableTestHost from './TableTestHost.svelte';
import type { TableColumn } from './types.js';

afterEach(cleanupCollections);

const ignore = ['data-testid', 'data-cell', 'data-no-row-open'];

const fancy = createRawSnippet(() => ({ render: () => '<em>Fancy</em>' }));

function names(table: Element): (string | null)[] {
	return [
		...table.querySelectorAll('tbody tr[data-key] th, tbody tr[data-key] td:first-child')
	].map(
		(cell) => cell.querySelector('[data-cell]')?.textContent ?? cell.textContent?.trim() ?? null
	);
}

test('renders typed data in native table structure with forwarded props and alignment', async () => {
	const screen = await render(TableTestHost, { density: 'compact', custom: true });
	const table = screen.getByRole('table', { name: 'Accounts' });
	const element = table.element();

	expect([...element.children].map((child) => child.tagName)).toEqual([
		'CAPTION',
		'THEAD',
		'TBODY'
	]);
	await expect.element(table).toHaveClass('consumer');
	await expect.element(table).toHaveAttribute('data-density', 'compact');
	await expect.element(table).toHaveAttribute('data-status', 'ready');
	await expect
		.element(screen.getByRole('columnheader', { name: 'Balance' }))
		.toHaveAttribute('data-align', 'end');
	await expect
		.element(screen.getByRole('rowheader', { name: /Household/ }))
		.toHaveAttribute('scope', 'row');
	expect(element.querySelector('tbody td[data-align="end"]')?.textContent).toContain('800');
	expect(element.querySelector('tbody tr')?.getAttribute('data-key')).toBe('1');
	expect(element).not.toHaveAttribute('aria-rowcount');
	expectContract(element, 'table', { ignore });
});

test('a full-width empty row shows its text or snippet', async () => {
	const plain = await render(TableTestHost, { items: [], labels: { empty: 'Empty' } });
	const cell = plain.getByText('Empty').element().closest('td');

	expect(cell).toHaveAttribute('colspan', '3');
	expect(cell?.parentElement).toHaveAttribute('data-ui-table-empty');
	expectContract(plain.getByRole('table').element(), 'table', { ignore });
	plain.unmount();

	const custom = await render(TableTestHost, { items: [], customEmpty: true });

	await expect.element(custom.getByText('Nothing here')).toHaveAttribute('data-empty-columns', '3');
});

test('items mode sorts in memory, toggles, and marks only the sorted header', async () => {
	const screen = await render(TableTestHost, { custom: true });
	const table = screen.getByRole('table').element();
	const sort = screen.getByRole('button', { name: 'Balance' });

	expect(names(table)).toEqual(['Household', 'Travel', 'Savings']);
	await sort.click();
	expect(names(table)).toEqual(['Travel', 'Household', 'Savings']);
	await expect
		.element(screen.getByRole('columnheader', { name: 'Balance' }))
		.toHaveAttribute('aria-sort', 'ascending');
	await expect
		.element(screen.getByRole('columnheader', { name: 'Account' }))
		.not.toHaveAttribute('aria-sort');
	expect(table.querySelectorAll('[aria-sort]')).toHaveLength(1);
	await sort.click();
	expect(names(table)).toEqual(['Savings', 'Household', 'Travel']);
	await expect
		.element(screen.getByRole('columnheader', { name: 'Balance' }))
		.toHaveAttribute('data-sort', 'descending');
	expectContract(table, 'table', { ignore });
});

test('items mode follows new items and columns and keeps the sort', async () => {
	const screen = await render(TableTestHost, { custom: true });
	const table = screen.getByRole('table').element();

	await screen.getByRole('button', { name: 'Balance' }).click();
	await screen.rerender({
		custom: true,
		items: [...accounts, { id: 4, name: 'Cash', balance: 100, active: true }]
	});
	expect(names(table)).toEqual(['Cash', 'Travel', 'Household', 'Savings']);
	await screen.rerender({
		custom: true,
		items: accounts,
		columns: [
			{ id: 'balance', header: 'Money', value: (account) => account.balance * 2, sort: true }
		]
	});
	expect([...table.querySelectorAll('tbody td')].map((cell) => cell.textContent?.trim())).toEqual([
		'600',
		'1600',
		'2400'
	]);
	await expect
		.element(screen.getByRole('columnheader', { name: 'Money' }))
		.toHaveAttribute('aria-sort', 'ascending');
});

test('model mode writes query.sort and follows the collection', async () => {
	const collection = accountCollection({ kind: 'local', items: () => accounts });
	const screen = await render(TableTestHost, { collection });

	await screen.getByRole('button', { name: 'Account' }).click();
	expect(collection.query.sort).toEqual([{ id: 'name', direction: 'ascending' }]);
	expect(names(screen.getByRole('table').element())).toEqual(['Household', 'Savings']);
	collection.query.sort = [{ id: 'balance', direction: 'descending' }];
	await expect
		.element(screen.getByRole('columnheader', { name: 'Balance' }))
		.toHaveAttribute('aria-sort', 'descending');
});

test('a paged collection sets aria-rowcount and counts the header as row 1', async () => {
	const collection = accountCollection({ kind: 'local', items: () => accounts });
	const screen = await render(TableTestHost, { collection });
	const table = screen.getByRole('table').element();

	collection.query.page = 2;
	await expect.element(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '4');
	expect(table.querySelector('thead tr')).toHaveAttribute('aria-rowindex', '1');
	expect(
		[...table.querySelectorAll('tbody tr')].map((row) => row.getAttribute('aria-rowindex'))
	).toEqual(['4']);
});

test('aria-busy and the empty row follow the loading status', async () => {
	const { loader, answer, fail } = gatedLoader();
	const collection = accountCollection(loader);
	const screen = await render(TableTestHost, { collection });
	const table = screen.getByRole('table');

	await expect.element(table).toHaveAttribute('aria-busy', 'true');
	await expect.element(table).toHaveAttribute('data-status', 'loading');
	expect(table.element().querySelector('[data-ui-table-empty]')).toBeNull();
	expectContract(table.element(), 'table', { ignore });
	await answer(0, { items: [], total: 0 });
	await expect.element(table).not.toHaveAttribute('aria-busy');
	expect(table.element().querySelector('[data-ui-table-empty]')).not.toBeNull();
	collection.query.page = 1;
	collection.refresh();
	await fail(1, new Error('down'));
	await expect.element(table).toHaveAttribute('data-status', 'error');
	expect(table.element().querySelector('[data-ui-table-empty]')).toBeNull();
	expectContract(table.element(), 'table', { ignore });
});

test('consumer attributes never replace the ones the table owns', async () => {
	const screen = await render(TableTestHost, {
		rowAttributes: () => ({
			'data-key': 'x',
			'data-ui-table-row': 'x',
			'aria-rowindex': 9,
			'data-extra': 'row'
		}),
		cellAttributes: (_account, column) => ({
			colspan: 3,
			scope: 'row',
			'data-align': 'end',
			'data-extra': column.id
		})
	});
	const row = screen.getByRole('table').element().querySelector('tbody tr') as HTMLElement;

	expect(row).toHaveAttribute('data-key', '1');
	expect(row).not.toHaveAttribute('data-ui-table-row', 'x');
	expect(row).not.toHaveAttribute('aria-rowindex');
	expect(row).toHaveAttribute('data-extra', 'row');
	expect(row.querySelector('td')).not.toHaveAttribute('colspan');
	expect(row.querySelector('td')).toHaveAttribute('data-align', 'end');
	expect(row.querySelector('td')).toHaveAttribute('data-extra', 'balance');
	expect(row.querySelector('th')).toHaveAttribute('scope', 'row');
});

test.each([
	['an empty column id', { columns: [{ id: '', header: 'A', value: () => 1 }] }, 'non-empty id'],
	[
		'a repeated column id',
		{
			columns: [
				{ id: 'a', header: 'A', value: () => 1 },
				{ id: 'a', header: 'B', value: () => 2 }
			]
		},
		'Duplicate column "a".'
	],
	['a repeated row key', { key: (): number => 1 }, 'Duplicate key 1'],
	['an empty row key', { key: (): string => '' }, 'Invalid key']
] as const)('%s is an error', async (_name, props, message) => {
	const screen = await render(TableTestHost, props);

	const error = screen.getByTestId('error');

	await expect.element(error).toBeInTheDocument();
	expect(error.element().textContent).toContain(message);
});

test('a loader collection with a repeated key ends in the error status', async () => {
	const { loader, answer } = gatedLoader();
	const collection = accountCollection(loader);
	const screen = await render(TableTestHost, { collection });

	await answer(0, { items: [accounts[0], accounts[0]], total: 2 });
	await expect.element(screen.getByRole('table')).toHaveAttribute('data-status', 'error');
});

test('items mode shows the own order while the sorted column is gone and sorts again when it returns', async () => {
	const screen = await render(TableTestHost, { custom: true });
	const table = screen.getByRole('table').element();
	const columns = [
		{ id: 'name', header: 'Account', value: (account: Account) => account.name, rowHeader: true }
	];

	await screen.getByRole('button', { name: 'Balance' }).click();
	expect(names(table)).toEqual(['Travel', 'Household', 'Savings']);
	await screen.rerender({ custom: true, columns });
	expect(names(table)).toEqual(['Household', 'Travel', 'Savings']);
	expect(table.querySelectorAll('[aria-sort]')).toHaveLength(0);
	await screen.rerender({ custom: true, columns: undefined });
	expect(names(table)).toEqual(['Travel', 'Household', 'Savings']);
	expect(table.querySelectorAll('[aria-sort]')).toHaveLength(1);
});

test('the table stays busy and shows the empty row while it refreshes', async () => {
	const { loader, answer } = gatedLoader();
	const collection = accountCollection(loader);
	const screen = await render(TableTestHost, { collection });
	const table = screen.getByRole('table');

	await answer(0, { items: [], total: 0 });
	collection.refresh();
	await expect.element(table).toHaveAttribute('data-status', 'refreshing');
	await expect.element(table).toHaveAttribute('aria-busy', 'true');
	expect(table.element().querySelector('[data-ui-table-empty]')).not.toBeNull();
});

test('a snippet header renders in a plain and in a sortable column', async () => {
	const columns: TableColumn<Account>[] = [
		{ id: 'name', header: fancy, value: (account: Account) => account.name },
		{ id: 'balance', header: fancy, value: (account: Account) => account.balance, sort: true }
	];
	const screen = await render(TableTestHost, { columns });

	expect(screen.getByRole('columnheader').elements()).toHaveLength(2);
	await expect.element(screen.getByRole('button', { name: 'Fancy' })).toBeInTheDocument();
	expect(screen.getByRole('table').element().querySelectorAll('thead em')).toHaveLength(2);
});

test('a snippet caption names the table', async () => {
	const caption = createRawSnippet(() => ({ render: () => '<span>Snippet name</span>' }));
	const screen = await render(TableTestHost, { caption });

	await expect.element(screen.getByRole('table', { name: 'Snippet name' })).toBeInTheDocument();
});

test('in items mode a column sorts by its own value even when its sort names another column', async () => {
	const columns: TableColumn<Account>[] = [
		{ id: 'first', header: 'First', value: (account: Account) => account.name, sort: 'name' },
		{ id: 'name', header: 'Last', value: (account: Account) => account.balance, sort: true }
	];
	const screen = await render(TableTestHost, { columns });
	const table = screen.getByRole('table').element();

	await screen.getByRole('button', { name: 'First' }).click();
	expect(names(table)).toEqual(['Household', 'Savings', 'Travel']);
	await expect
		.element(screen.getByRole('columnheader', { name: 'First' }))
		.toHaveAttribute('aria-sort', 'ascending');
	expect(table.querySelectorAll('[aria-sort]')).toHaveLength(1);
});

test('with a collection a column naming another sort id sets it, and only one header is marked', async () => {
	const collection = accountCollection({ kind: 'local', items: () => accounts });
	const columns: TableColumn<Account>[] = [
		{
			id: 'amount',
			header: 'Amount',
			value: (account: Account) => account.balance,
			sort: 'balance'
		},
		{ id: 'money', header: 'Money', value: (account: Account) => account.balance, sort: 'balance' }
	];
	const screen = await render(TableTestHost, { collection, columns });
	const table = screen.getByRole('table').element();

	await screen.getByRole('button', { name: 'Amount' }).click();
	expect(collection.query.sort).toEqual([{ id: 'balance', direction: 'ascending' }]);
	await expect
		.element(screen.getByRole('columnheader', { name: 'Amount' }))
		.toHaveAttribute('aria-sort', 'ascending');
	expect(table.querySelectorAll('[aria-sort]')).toHaveLength(1);
	expect(table.querySelectorAll('[data-sort]')).toHaveLength(1);
});
