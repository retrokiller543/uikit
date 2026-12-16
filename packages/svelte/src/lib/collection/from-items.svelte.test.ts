import { describe, expect, test } from 'vitest';
import {
	accounts,
	accountSorts,
	keysOf,
	type Account
} from '../test/collection-fixtures.svelte.js';
import { createItemsCollection } from './from-items.svelte.js';

describe('items collection', () => {
	test('follows the array the items getter returns', () => {
		let list = $state<Account[]>([...accounts]);
		const collection = createItemsCollection({
			items: () => list,
			key: (account) => account.id
		});

		expect(keysOf(collection)).toEqual([1, 2, 3]);

		list = [...accounts, { id: 4, name: 'Pension', balance: 50, active: true }];

		expect(keysOf(collection)).toEqual([1, 2, 3, 4]);
	});

	test('reorders the items when a sort is set', () => {
		const collection = createItemsCollection({
			items: () => accounts,
			key: (account) => account.id,
			sort: accountSorts
		});

		collection.query.sort = [{ id: 'name', direction: 'descending' }];

		expect(keysOf(collection)).toEqual([2, 3, 1]);
	});

	test('has a selection only when given the option', () => {
		const plain = createItemsCollection({ items: () => accounts, key: (account) => account.id });
		const selecting = createItemsCollection({
			items: () => accounts,
			key: (account) => account.id,
			selection: { selectable: (account) => account.id !== 2 }
		});

		selecting.selection!.togglePage(true);

		expect(plain.selection).toBeUndefined();
		expect([...selecting.selection!.keys]).toEqual([1, 3]);
	});
});
