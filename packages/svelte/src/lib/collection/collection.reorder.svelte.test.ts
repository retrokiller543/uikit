import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import type { ReorderIntent } from '../attachments/sortable/types.js';
import {
	accountCollection,
	accountQuery,
	accounts,
	cleanupCollections,
	gate,
	gatedLoader,
	intentLog,
	keysOf,
	type Account,
	type AccountCollection
} from '../test/collection-fixtures.svelte.js';
import { externalSource, localSource } from './sources.js';

afterEach(cleanupCollections);

/** Turns the order 1, 2, 3 into 2, 3, 1. */
const firstToEnd: ReorderIntent<number | string> = { activeId: 1, fromIndex: 0, toIndex: 2 };
/** Turns the order 2, 3, 1 into 3, 1, 2. */
const secondToEnd: ReorderIntent<number | string> = { activeId: 2, fromIndex: 0, toIndex: 2 };

/** The accounts with the given ids, in that order. An id without an account gets a new one. */
function ordered(...ids: number[]): Account[] {
	return ids.map(
		(id) =>
			accounts.find((account) => account.id === id) ?? {
				id,
				name: `Account ${id}`,
				balance: 0,
				active: true
			}
	);
}

/** A local collection over an array the test can replace, showing `pageSize` items. */
function setup(pageSize = 3) {
	let items = $state.raw(ordered(1, 2, 3));
	const collection = accountCollection(
		localSource(() => items),
		{ pageSize }
	);

	return {
		collection,
		setItems(...ids: number[]) {
			items = ordered(...ids);
		},
		editItems(change: Partial<Account>) {
			items = items.map((item) => ({ ...item, ...change }));
		}
	};
}

describe('the items of a local source after a move', () => {
	test.each([
		['another order', [3, 2, 1]],
		['a new first item', [4, 1, 2, 3]],
		['one item fewer', [1, 3]]
	])('%s shows as the app has it', async (_name, ids) => {
		const { collection, setItems } = setup(10);

		await collection.reorder(firstToEnd, () => {});
		expect(keysOf(collection)).toEqual([2, 3, 1]);
		setItems(...ids);

		expect(keysOf(collection)).toEqual(ids);
	});

	test('a change on another page ends the manual order too', async () => {
		const { collection, setItems } = setup(2);

		await collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => {});
		expect(keysOf(collection)).toEqual([2, 1]);
		setItems(1, 2, 4, 3);

		expect(keysOf(collection)).toEqual([1, 2]);
	});

	test('a change to an item itself keeps the manual order', async () => {
		const { collection, editItems } = setup();

		await collection.reorder(firstToEnd, () => {});
		editItems({ balance: 1 });

		expect(keysOf(collection)).toEqual([2, 3, 1]);
		expect(collection.result.entries[0].item.balance).toBe(1);
	});

	test('an order that ended does not come back with the old items', async () => {
		const { collection, setItems } = setup();

		await collection.reorder(firstToEnd, () => {});
		setItems(3, 2, 1);
		expect(keysOf(collection)).toEqual([3, 2, 1]);
		setItems(1, 2, 3);

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('a next move starts from the changed items, even when nothing read them', async () => {
		const { collection, setItems } = setup();

		await collection.reorder(firstToEnd, () => {});
		setItems(1, 3, 2);
		await collection.reorder(firstToEnd, () => {});

		expect(keysOf(collection)).toEqual([3, 2, 1]);
	});
});

test('a next move starts from the source order after a query change that nothing read', async () => {
	const { collection, setItems } = setup(10);

	setItems(1, 2, 3, 4);
	await collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 3 }, () => {});
	collection.query.criteria.active = true;
	await collection.reorder({ activeId: 3, fromIndex: 1, toIndex: 2 }, () => {});

	expect(keysOf(collection)).toEqual([1, 4, 3]);
});

describe('items that change during apply', () => {
	test('the move stays up until apply is done, then the items show', async () => {
		const { collection, setItems } = setup(10);
		const stored = gate<void>();
		const move = collection.reorder(firstToEnd, () => stored.promise);

		setItems(4, 1, 2, 3);
		expect(keysOf(collection)).toEqual([2, 3, 1, 4]);
		stored.resolve();
		await move;

		expect(keysOf(collection)).toEqual([4, 1, 2, 3]);
	});

	test('storing the move in apply shows it, and an undo right after shows too', async () => {
		const { collection, setItems } = setup();

		await collection.reorder(firstToEnd, () => setItems(2, 3, 1));
		setItems(1, 2, 3);

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('items that change and change back before apply is done show as they are', async () => {
		const { collection, setItems } = setup();
		const stored = gate<void>();
		const move = collection.reorder(firstToEnd, () => stored.promise);

		setItems(2, 3, 1);
		expect(keysOf(collection)).toEqual([2, 3, 1]);
		setItems(1, 2, 3);
		expect(keysOf(collection)).toEqual([2, 3, 1]);
		stored.resolve();
		await move;

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('a failed move shows the changed items, not the manual order before it', async () => {
		const { collection, setItems } = setup();
		const stored = gate<void>();

		await collection.reorder(firstToEnd, () => {});

		const move = collection.reorder(secondToEnd, () => stored.promise);

		setItems(3, 2, 1);
		stored.reject(new Error('nope'));
		await expect(move).rejects.toThrow('nope');

		expect(keysOf(collection)).toEqual([3, 2, 1]);
	});
});

test('a failed move does not bring an earlier order back over a page that arrived meanwhile', async () => {
	const { loader, answer } = gatedLoader();
	const collection = accountCollection(loader, { pageSize: 3 });
	const page = { items: ordered(1, 2, 3), total: 3 };
	const stored = gate<void>();

	await answer(0, page);
	await collection.reorder(firstToEnd, () => {});

	const move = collection.reorder(secondToEnd, () => stored.promise);

	collection.refresh();
	await answer(1, page);
	stored.reject(new Error('nope'));
	await expect(move).rejects.toThrow('nope');

	expect(keysOf(collection)).toEqual([1, 2, 3]);
});

describe('one move at a time', () => {
	test('a move during a pending one is refused, and a failure then undoes the first', async () => {
		const { collection } = setup();
		const stored = gate<void>();
		const calls: string[] = [];
		const move = collection.reorder(firstToEnd, () => stored.promise);

		expect(collection.canReorder).toBe(false);
		await expect(
			collection.reorder(secondToEnd, () => void calls.push('second'))
		).rejects.toMatchObject({ code: 'reorder-unavailable' });
		expect(keysOf(collection)).toEqual([2, 3, 1]);
		stored.reject(new Error('nope'));
		await expect(move).rejects.toThrow('nope');

		expect(calls).toEqual([]);
		expect(keysOf(collection)).toEqual([1, 2, 3]);
		expect(collection.canReorder).toBe(true);
	});

	test('a second move after the first is stored builds on it, and its failure keeps the first', async () => {
		const { collection } = setup();

		await collection.reorder(firstToEnd, () => {});
		expect(collection.canReorder).toBe(true);
		await collection.reorder(secondToEnd, () => {});
		expect(keysOf(collection)).toEqual([3, 1, 2]);
		await expect(
			collection.reorder({ activeId: 3, fromIndex: 0, toIndex: 2 }, () => {
				throw new Error('nope');
			})
		).rejects.toThrow('nope');

		expect(keysOf(collection)).toEqual([3, 1, 2]);
	});
});

describe('moves that cannot run', () => {
	/** Asks for a move and returns whether `apply` ran and the code of the rejection. */
	async function attempt(collection: AccountCollection, activeId: number | string) {
		let applied = false;
		const code = await collection
			.reorder({ activeId, fromIndex: 0, toIndex: 1 }, () => void (applied = true))
			.then(
				() => undefined,
				(error) => error.code
			);

		return { applied, code };
	}

	test.each([
		['an unknown key', 99],
		['a key of another type', '1'],
		['a key on another page', 3]
	])('%s is refused with invalid-key before anything moves', async (_name, activeId) => {
		const { collection } = setup(2);

		await collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => {});

		expect(await attempt(collection, activeId)).toEqual({ applied: false, code: 'invalid-key' });
		expect(keysOf(collection)).toEqual([2, 1]);
		expect(collection.canReorder).toBe(true);
	});

	test('a page that does not answer the query after a failed load cannot be reordered', async () => {
		const { loader, answer, fail } = gatedLoader();
		const collection = accountCollection(loader, {
			initial: { sort: [{ id: 'name', direction: 'ascending' }] }
		});

		await answer(0, { items: accounts.slice(0, 2), total: 3 });
		collection.query.sort = [];
		flushSync();
		await fail(1, new Error('offline'));

		expect(collection).toMatchObject({ status: 'error', settled: false, canReorder: false });
		expect(await attempt(collection, 1)).toEqual({ applied: false, code: 'reorder-unavailable' });
	});

	test('a page an owner failed to replace cannot be reordered', async () => {
		const { onquery, fail } = intentLog();
		const initial = { items: accounts.slice(0, 2), total: 3, query: accountQuery() };
		const collection = accountCollection(externalSource({ initial, onquery }));

		collection.query.page = 2;
		flushSync();
		await fail(0, new Error('route failed'));

		expect(await attempt(collection, 1)).toEqual({ applied: false, code: 'reorder-unavailable' });
	});

	test('a failed refresh still answers the query, so its page can be reordered', async () => {
		const { loader, answer, fail } = gatedLoader();
		const collection = accountCollection(loader);

		await answer(0, { items: accounts.slice(0, 2), total: 3 });
		collection.refresh();
		await fail(1, new Error('offline'));

		expect(await attempt(collection, 1)).toEqual({ applied: true, code: undefined });
	});
});
