import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountCollection,
	accounts,
	cleanupCollections
} from '../../test/collection-fixtures.svelte.js';
import {
	handle,
	handleElement,
	itemLabel,
	live,
	moveDown,
	names,
	threeAccounts,
	view
} from '../../test/data-view-fixtures.js';
import DataViewTestHost from './DataViewTestHost.svelte';

afterEach(cleanupCollections);

const stored = (name: string) => accounts.find((account) => account.name === name)!;

test('in the grid ArrowRight moves an item and ArrowDown does not', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		layout: 'grid',
		reorderable: true,
		itemLabel,
		onreorder
	});

	handleElement(screen, 'Household').focus();
	await userEvent.keyboard(' {ArrowDown} ');
	expect(onreorder).not.toHaveBeenCalled();

	await userEvent.keyboard(' {ArrowRight} ');
	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
	expect(onreorder).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({
			item: stored('Household'),
			intent: expect.objectContaining({ fromIndex: 0, toIndex: 1 })
		})
	);
});

test('in the grid under dir="rtl" ArrowLeft moves an item forward', async () => {
	const screen = await render(DataViewTestHost, {
		layout: 'grid',
		dir: 'rtl',
		reorderable: true,
		itemLabel,
		onreorder: vi.fn()
	});

	handleElement(screen, 'Household').focus();
	await userEvent.keyboard(' ');
	await expect.poll(() => live(screen).textContent).toBe('Household picked up. Position 1 of 3.');
	await userEvent.keyboard('{ArrowLeft} ');

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
});

test('an item renamed in place keeps its new handle name after a move', async () => {
	const rows = $state(accounts.map((account) => ({ ...account })));
	const screen = await render(DataViewTestHost, {
		items: rows,
		reorderable: true,
		itemLabel,
		onreorder: vi.fn()
	});

	rows[0].name = 'Uno';
	await expect.element(handle(screen, 'Uno')).toBeVisible();
	await moveDown(screen, 'Travel');
	await expect.poll(() => names(screen)).toEqual(['Uno', 'Savings', 'Travel']);

	await expect.element(handle(screen, 'Uno')).toBeVisible();
	expect(handle(screen, 'Household').elements()).toHaveLength(0);
});

test('a handle keeps the changed labels.reorder after a move', async () => {
	const props = { reorderable: true, itemLabel, onreorder: vi.fn() };
	const screen = await render(DataViewTestHost, props);

	await screen.rerender({ ...props, labels: { reorder: (name) => `Move ${name}` } });
	await expect.element(screen.getByRole('button', { name: 'Move Household' })).toBeVisible();
	screen.getByRole('button', { name: 'Move Household' }).element().focus();
	await userEvent.keyboard(' {ArrowDown} ');
	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);

	expect(screen.getByRole('button', { name: /^Move / }).elements()).toHaveLength(3);
	await expect.element(screen.getByRole('button', { name: 'Move Household' })).toBeVisible();
});

test.each([1, 2])(
	'one arrow key moves one place after reorderable.pointer changed %i time(s)',
	async (switches) => {
		const onreorder = vi.fn();
		const props = { itemLabel, onreorder };
		const screen = await render(DataViewTestHost, { ...props, reorderable: true });

		for (const pointer of ['item', 'handle'].slice(0, switches) as ('item' | 'handle')[]) {
			await screen.rerender({ ...props, reorderable: { pointer } });
		}

		handleElement(screen, 'Household').focus();
		await userEvent.keyboard(' ');
		expect(view(screen).querySelector('[data-ui-sortable-active]')).not.toBeNull();
		await userEvent.keyboard('{ArrowDown} ');

		await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
		expect(onreorder).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ intent: expect.objectContaining({ toIndex: 1 }) })
		);
	}
);

test('the announcement counts across pages, as aria-posinset does', async () => {
	const collection = accountCollection({ kind: 'local', items: () => accounts }, { pageSize: 2 });
	const screen = await render(DataViewTestHost, {
		collection,
		reorderable: true,
		itemLabel,
		onreorder: vi.fn()
	});

	collection.query.page = 2;
	await expect.element(handle(screen, 'Savings')).toBeVisible();
	handleElement(screen, 'Savings').focus();
	await userEvent.keyboard(' ');

	await expect.poll(() => live(screen).textContent).toBe('Savings picked up. Position 3 of 3.');
	expect(view(screen).querySelector('[aria-posinset="3"]')).not.toBeNull();
});

test('a keyboard pickup that ends because reordering turns off announces the cancel', async () => {
	const collection = threeAccounts();
	const screen = await render(DataViewTestHost, {
		collection,
		reorderable: true,
		itemLabel,
		onreorder: vi.fn()
	});

	handleElement(screen, 'Household').focus();
	await userEvent.keyboard(' ');
	await expect.poll(() => live(screen).textContent).toBe('Household picked up. Position 1 of 3.');
	collection.query.sort = [{ id: 'name', direction: 'ascending' }];

	await expect.poll(() => live(screen).textContent).toBe('Household move cancelled.');
});
