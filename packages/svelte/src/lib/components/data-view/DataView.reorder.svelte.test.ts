import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountCollection,
	accounts,
	cleanupCollections,
	gate,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import {
	drag,
	handle,
	handleElement,
	ignore,
	itemLabel,
	items,
	live,
	moveDown,
	names,
	type Screen,
	threeAccounts,
	view
} from '../../test/data-view-fixtures.js';
import { centre, firePointer } from '../../test/sortable-fixtures.js';
import DataViewTestHost from './DataViewTestHost.svelte';

afterEach(cleanupCollections);

test('a keyboard move through the handle shows, is stored, keeps the focus and is announced', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, { reorderable: true, itemLabel, onreorder });

	await moveDown(screen, 'Household');

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
	expect(onreorder).toHaveBeenCalledExactlyOnceWith({
		item: accounts[0],
		intent: { activeId: 1, fromIndex: 0, toIndex: 1, beforeId: 3, afterId: 2 }
	});
	await expect.element(handle(screen, 'Household')).toHaveFocus();
	await expect.poll(() => live(screen).textContent).toBe('Household moved to position 2 of 3.');
	expectContract(view(screen), 'data-view', { ignore });
});

test('a pointer drag in the grid moves an item across rows', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		layout: 'grid',
		style: 'width: 600px',
		reorderable: true,
		itemLabel,
		onreorder
	});
	const [first, , third] = items(screen);

	expect(third.getBoundingClientRect().top).toBeGreaterThan(first.getBoundingClientRect().top);
	await drag(handleElement(screen, 'Household'), third);

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Savings', 'Household']);
	expect(onreorder).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({
			item: accounts[0],
			intent: expect.objectContaining({ activeId: 1, fromIndex: 0, toIndex: 2 })
		})
	);
});

test('the move shows while onreorder is pending, and the handles are off until it is stored', async () => {
	const stored = gate<void>();
	const onreorder = vi.fn(() => stored.promise);
	const screen = await render(DataViewTestHost, { reorderable: true, itemLabel, onreorder });

	await moveDown(screen, 'Household');

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
	await expect.element(handle(screen, 'Household')).toHaveAttribute('aria-disabled', 'true');
	await expect.element(handle(screen, 'Household')).toHaveFocus();
	await userEvent.keyboard(' ');
	expect(view(screen).querySelector('[data-ui-sortable-active]')).toBeNull();
	stored.resolve();
	await expect.element(handle(screen, 'Household')).not.toHaveAttribute('aria-disabled');
	await expect.poll(() => live(screen).textContent).toBe('Household moved to position 2 of 3.');
	expect(names(screen)).toEqual(['Travel', 'Household', 'Savings']);
	expect(onreorder).toHaveBeenCalledTimes(1);
});

test.each([
	['rejects', true],
	['throws', false]
])('an onreorder that %s rolls the move back and calls onreordererror once', async (_, rejects) => {
	const stored = gate<void>();
	const onreordererror = vi.fn();
	const onreorder = vi.fn((_event: unknown) => {
		if (!rejects) throw new Error('refused');

		return stored.promise.then(() => Promise.reject(new Error('refused')));
	});
	const screen = await render(DataViewTestHost, {
		reorderable: true,
		itemLabel,
		onreorder,
		onreordererror
	});

	await moveDown(screen, 'Household');

	if (rejects) {
		await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
		expect(onreordererror).not.toHaveBeenCalled();
		stored.resolve();
	}

	await expect.poll(() => onreordererror.mock.calls.length).toBe(1);
	await expect.poll(() => names(screen)).toEqual(['Household', 'Travel', 'Savings']);
	expect(onreordererror).toHaveBeenCalledExactlyOnceWith(
		new Error('refused'),
		onreorder.mock.calls[0][0]
	);
	await expect.poll(() => live(screen).textContent).toBe('Household could not be moved.');
	await expect.element(handle(screen, 'Household')).toHaveFocus();
});

test('reordering is off while the query is sorted', async () => {
	const onreorder = vi.fn();
	const onreordererror = vi.fn();
	const collection = threeAccounts();
	const screen = await render(DataViewTestHost, {
		collection,
		reorderable: true,
		itemLabel,
		onreorder,
		onreordererror
	});

	collection.query.sort = [{ id: 'name', direction: 'descending' }];
	await expect.element(handle(screen, 'Household')).toHaveAttribute('aria-disabled', 'true');
	expect(names(screen)).toEqual(['Travel', 'Savings', 'Household']);
	await moveDown(screen, 'Travel');
	await expect.element(handle(screen, 'Travel')).toHaveFocus();
	await drag(handleElement(screen, 'Travel'), items(screen)[2]);

	expect(names(screen)).toEqual(['Travel', 'Savings', 'Household']);
	expect(onreorder).not.toHaveBeenCalled();
	expect(onreordererror).not.toHaveBeenCalled();
	expect(view(screen).querySelector('[data-ui-sortable-active]')).toBeNull();
});

test('reordering is off while the collection loads', async () => {
	const { loader, answer } = gatedLoader();
	const onreorder = vi.fn();
	const collection = accountCollection(loader, { pageSize: 3 });
	const screen = await render(DataViewTestHost, {
		collection,
		reorderable: true,
		itemLabel,
		onreorder
	});

	await answer(0, { items: accounts, total: 3 });
	await expect.element(handle(screen, 'Household')).not.toHaveAttribute('aria-disabled');
	collection.refresh();
	await expect.element(handle(screen, 'Household')).toHaveAttribute('aria-disabled', 'true');
	await moveDown(screen, 'Household');
	await drag(handleElement(screen, 'Household'), items(screen)[2]);

	expect(onreorder).not.toHaveBeenCalled();
	await answer(1, { items: accounts, total: 3 });
	expect(names(screen)).toEqual(['Household', 'Travel', 'Savings']);
});

test('a drag or pickup in progress is cancelled, not committed, when reordering turns off', async () => {
	const onreorder = vi.fn();
	const collection = threeAccounts();
	const screen = await render(DataViewTestHost, {
		collection,
		reorderable: true,
		itemLabel,
		onreorder
	});

	await drag(handleElement(screen, 'Household'), items(screen)[2], { release: false });
	expect(view(screen).querySelector('[data-ui-sortable-active]')).not.toBeNull();
	collection.query.sort = [{ id: 'name', direction: 'ascending' }];
	await expect.poll(() => view(screen).querySelector('[data-ui-sortable-active]')).toBeNull();
	firePointer(handleElement(screen, 'Household'), 'pointerup', centre(items(screen)[2]));
	await Promise.resolve();

	expect(onreorder).not.toHaveBeenCalled();
	collection.query.sort = [];
	await expect.element(handle(screen, 'Household')).not.toHaveAttribute('aria-disabled');
	handleElement(screen, 'Household').focus();
	await userEvent.keyboard(' ');
	await expect.poll(() => live(screen).textContent).toBe('Household picked up. Position 1 of 3.');
});

test('plain items: the app stores the move in its items', async () => {
	let screen!: Screen;
	const onreorder = vi.fn(
		async ({ item, intent }: { item: (typeof accounts)[number]; intent: { toIndex: number } }) => {
			const rest = accounts.filter((account) => account !== item);

			rest.splice(intent.toIndex, 0, item);
			await screen.rerender({ reorderable: true, itemLabel, onreorder, items: rest });
		}
	);

	screen = await render(DataViewTestHost, { reorderable: true, itemLabel, onreorder });
	await moveDown(screen, 'Household');

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
	await expect.element(handle(screen, 'Household')).not.toHaveAttribute('aria-disabled');
	await expect.element(handle(screen, 'Household')).toHaveFocus();
});

test('plain items: a move the app does not store stays shown', async () => {
	const screen = await render(DataViewTestHost, {
		reorderable: true,
		itemLabel,
		onreorder: vi.fn()
	});

	await moveDown(screen, 'Household');

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Household', 'Savings']);
	await expect.element(handle(screen, 'Household')).not.toHaveAttribute('aria-disabled');
	expect(names(screen)).toEqual(['Travel', 'Household', 'Savings']);
});

test('the item of the event is the item of the collection now shown', async () => {
	const other = accountCollection(
		{
			kind: 'local',
			items: () => accounts.map((account) => ({ ...account, name: `${account.name}!` }))
		},
		{ pageSize: 3 }
	);
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		collection: threeAccounts(),
		reorderable: true,
		itemLabel,
		onreorder
	});

	await screen.rerender({ collection: other, reorderable: true, itemLabel, onreorder });
	await moveDown(screen, 'Household!');

	await expect.poll(() => onreorder.mock.calls.length).toBe(1);
	expect(onreorder.mock.calls[0][0].item).toEqual(expect.objectContaining({ name: 'Household!' }));
});

test('pointer item starts a mouse drag anywhere on the item but leaves its inputs alone', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		reorderable: { pointer: 'item' },
		itemLabel,
		onreorder,
		style: 'width: 600px'
	});
	const target = items(screen)[2];

	await screen.getByTestId('input-1').fill('draft');
	await userEvent.click(screen.getByTestId('input-1'));
	await expect.element(screen.getByTestId('input-1')).toHaveFocus();
	expect(onreorder).not.toHaveBeenCalled();

	await drag(items(screen)[0].querySelector('span')!, target, { type: 'touch' });
	expect(onreorder).not.toHaveBeenCalled();

	await drag(items(screen)[0].querySelector('span')!, target);
	await expect.poll(() => names(screen)).toEqual(['Travel', 'Savings', 'Household']);
	expect(onreorder).toHaveBeenCalledTimes(1);
	expect(screen.getByTestId('input-1').element()).toHaveProperty('value', 'draft');
});

test('pointer item also drags by its handle and keeps the keyboard pickup', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		reorderable: { pointer: 'item' },
		itemLabel,
		onreorder
	});

	await drag(handleElement(screen, 'Household'), items(screen)[2]);
	await expect.poll(() => onreorder.mock.calls.length).toBe(1);
	await moveDown(screen, 'Savings');
	await expect.poll(() => live(screen).textContent).toContain('Savings');
});

test('pointer handle does not drag from the item body', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, { reorderable: true, itemLabel, onreorder });

	await drag(items(screen)[0].querySelector('span')!, items(screen)[2]);

	expect(onreorder).not.toHaveBeenCalled();
});

test('the handle is named from itemLabel and labels.reorder, or the key', async () => {
	const named = await render(DataViewTestHost, {
		reorderable: true,
		itemLabel,
		labels: { reorder: (name) => `Move ${name} now` }
	});

	await expect.element(named.getByRole('button', { name: 'Move Travel now' })).toBeVisible();
	await named.unmount();

	const keyed = await render(DataViewTestHost, { reorderable: true });

	await expect.element(keyed.getByRole('button', { name: 'Reorder 2' })).toBeVisible();
	expect(keyed.getByRole('button').elements()).toHaveLength(3);
});

test('without reorderable there is no handle and no reorder markup', async () => {
	const screen = await render(DataViewTestHost, {});

	expect(view(screen).querySelector('[data-ui-data-view-handle]')).toBeNull();
	expect(view(screen)).not.toHaveAttribute('data-reorderable');
	expect(view(screen).querySelector('[data-ui-sortable-zone]')).toBeNull();
	expect(view(screen).querySelector('[data-ui-sortable-item]')).toBeNull();
});

test('the handle is a native button and data-reorderable is on the root only', async () => {
	const screen = await render(DataViewTestHost, { reorderable: true, itemLabel, toggle: true });
	const element = handleElement(screen, 'Household');

	expect(element.tagName).toBe('BUTTON');
	expect(element).toHaveAttribute('type', 'button');
	expect(element).toHaveAttribute('data-ui-data-view-handle');
	expect(view(screen)).toHaveAttribute('data-reorderable');
	expect(view(screen).querySelectorAll('[data-reorderable]')).toHaveLength(0);
	expectContract(view(screen), 'data-view', { ignore });
});

test('the sortable goes with the component', async () => {
	const screen = await render(DataViewTestHost, { reorderable: true, itemLabel });
	const root = view(screen);

	expect(root.querySelector('[data-ui-sortable-live]')).not.toBeNull();
	await screen.unmount();
	expect(root.querySelector('[data-ui-sortable-live]')).toBeNull();
});
