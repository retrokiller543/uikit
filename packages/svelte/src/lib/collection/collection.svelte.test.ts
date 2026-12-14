import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import type { ReorderIntent } from '../attachments/sortable/types.js';
import {
	accountCollection,
	accountCriteria,
	accountQuery,
	accounts,
	cleanupCollections,
	errorCodeOf,
	gatedLoader,
	keysOf,
	type Account,
	type AccountCollection,
	type AccountQuery
} from '../test/collection-fixtures.svelte.js';
import { createCollection } from './collection.svelte.js';
import CollectionBindHost from './CollectionBindHost.svelte';
import { externalSource, localSource } from './sources.js';

afterEach(cleanupCollections);

const moveFirstToEnd: ReorderIntent<number | string> = {
	activeId: 1,
	fromIndex: 0,
	toIndex: 2,
	afterId: 3
};

function local(pageSize = 2): AccountCollection {
	return accountCollection(
		localSource(() => accounts),
		{ pageSize }
	);
}

describe('local source', () => {
	test('combines several criteria before sorting and paging, and lists them as plain values', () => {
		const match = { name: 'Household', owner: { city: 'Stockholm' }, balance: 800, active: true };
		const items: Account[] = [
			{ ...match, id: 1, name: 'Travel' },
			{ ...match, id: 2, owner: { city: 'Malmo' } },
			{ ...match, id: 3, active: false },
			{ ...match, id: 4, balance: 300 },
			{ ...match, id: 5 },
			{ ...match, id: 6, balance: 1200 },
			{ ...match, id: 7, balance: 900 }
		];
		const collection = accountCollection(localSource(() => items));

		collection.query.criteria.q = 'hold';
		collection.query.criteria.city = 'Stockholm';
		collection.query.criteria.active = true;
		collection.query.criteria.balance = { min: 500 };
		collection.query.sort = [{ id: 'balance', direction: 'descending' }];

		expect(keysOf(collection)).toEqual([6, 7]);
		expect(collection.result).toMatchObject({ total: 3, page: 1, pages: 2 });
		expect(collection.active).toEqual([
			{ id: 'q', kind: 'search', label: 'Search', value: 'hold' },
			{ id: 'city', kind: 'select', label: 'City', value: 'Stockholm' },
			{ id: 'active', kind: 'boolean', label: 'Active', value: true },
			{ id: 'balance', kind: 'range', label: 'Balance', value: { min: 500 } }
		]);
	});

	test('reads missing nested data without throwing', () => {
		const collection = local(10);

		collection.query.criteria.city = 'Malmo';

		expect(keysOf(collection)).toEqual([2]);
	});

	test('puts the page back to 1 in the same read when the criteria or the sort change', () => {
		const collection = local();

		collection.query.page = 2;
		expect(collection.result.page).toBe(2);
		collection.query.criteria.active = true;
		expect(collection.result.page).toBe(1);
		collection.query.page = 2;
		collection.query.sort = [{ id: 'balance', direction: 'ascending' }];

		expect(collection.result.page).toBe(1);
	});

	test('clamps an out-of-range page in the result', () => {
		const collection = local();

		collection.query.page = 9;

		expect(collection.result).toMatchObject({ page: 2, pages: 2, from: 3, to: 3 });
		expect(collection.query.page).toBe(9);
	});

	test('picks up a change to the items', () => {
		let items = $state<readonly Account[]>(accounts.slice(0, 1));
		const collection = accountCollection(localSource(() => items));

		items = accounts;

		expect(keysOf(collection)).toEqual([1, 2]);
		expect(collection.result.total).toBe(3);
	});

	test('is ready and settled, and needs no effect root', () => {
		const collection = createCollection({
			key: (account: Account) => account.id,
			source: localSource(() => accounts)
		});

		expect(collection).toMatchObject({ status: 'ready', settled: true, cause: undefined });
		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('cannot reconcile a page', () => {
		const collection = local();

		expect(
			errorCodeOf(() => collection.reconcile({ items: [], total: 0, query: collection.query }))
		).toBe('unsupported-source');
	});
});

describe('reset', () => {
	test('restores the given criteria, or all of them, to their defaults', () => {
		const collection = local();

		collection.query.criteria.q = 'x';
		collection.query.criteria.active = true;
		collection.reset(['q']);
		expect(collection.query.criteria).toMatchObject({ q: '', active: true });
		collection.reset();

		expect(collection.active).toEqual([]);
	});
});

describe('snapshot, restore and initial', () => {
	test('a snapshot survives JSON with "show all" as "all"', () => {
		const source = local(Infinity);
		const target = local();

		source.query.criteria.balance = { min: 500 };
		source.query.sort = [{ id: 'name', direction: 'ascending' }];

		const json = JSON.parse(JSON.stringify(source.snapshot()));

		target.restore(json);

		expect(json.pageSize).toBe('all');
		expect(target.query.pageSize).toBe(Infinity);
		expect(target.snapshot()).toEqual(source.snapshot());
		expect(keysOf(target)).toEqual([1, 3]);
	});

	test('restore copies its input and keeps the restored page', () => {
		const collection = local();
		const snapshot = { ...collection.snapshot(), criteria: { ...collection.snapshot().criteria } };

		snapshot.criteria.balance = { min: 200 };
		snapshot.page = 2;
		collection.restore(snapshot);
		(snapshot.criteria.balance as { min: number }).min = 900;

		expect(collection.query.criteria.balance).toEqual({ min: 200 });
		expect(collection.query.page).toBe(2);
	});

	test('restore rejects an invalid page and changes nothing', () => {
		const collection = local();
		const before = collection.snapshot();

		expect(
			errorCodeOf(() =>
				collection.restore({ ...before, criteria: { ...before.criteria, q: 'x' }, page: 0 })
			)
		).toBe('invalid-page');
		expect(collection.snapshot()).toEqual(before);
	});

	test('restore rejects an unknown sort id and changes nothing', () => {
		const collection = local();
		const before = collection.snapshot();
		const sort = [{ id: 'missing', direction: 'ascending' }] as unknown as typeof before.sort;

		expect(
			errorCodeOf(() =>
				collection.restore({ ...before, criteria: { ...before.criteria, q: 'x' }, sort })
			)
		).toBe('unknown-sort');
		expect(collection.snapshot()).toEqual(before);
	});

	test('initial sets the starting query over the defaults, and accepts "all"', () => {
		const initial = { criteria: { active: true }, page: 1, pageSize: 'all' as const };
		const collection = accountCollection(
			localSource(() => accounts),
			{ initial }
		);

		initial.criteria.active = false;

		expect(collection.query.criteria).toMatchObject({ q: '', active: true });
		expect(collection.query.pageSize).toBe(Infinity);
		expect(keysOf(collection)).toEqual([1, 3]);
	});
});

describe('snapshots that do not fit the definitions', () => {
	/** An external source whose empty initial page answers the given query. */
	const externalAt = (query: AccountQuery) =>
		externalSource<Account, AccountQuery>({
			initial: { items: [], total: 0, query },
			onquery: () => {}
		});

	const starts: [string, (criteria: AccountQuery['criteria']) => AccountCollection][] = [
		[
			'initial',
			(criteria) =>
				accountCollection(
					localSource(() => accounts),
					{ initial: { criteria } }
				)
		],
		[
			'restore',
			(criteria) => {
				const collection = local();

				collection.restore(accountQuery({ criteria }));

				return collection;
			}
		],
		['an external page', (criteria) => accountCollection(externalAt(accountQuery({ criteria })))]
	];

	test.each(starts)(
		'%s gives an undefined criterion its default and drops an unknown one',
		(_name, start) => {
			const criteria = {
				q: undefined,
				active: null,
				balance: { min: 1 },
				removed: 'x',
				toString: 1
			};
			const collection = start(criteria as unknown as AccountQuery['criteria']);

			expect(collection.query.criteria).toEqual({
				q: '',
				city: null,
				active: null,
				balance: { min: 1 }
			});
			expect(Object.keys(collection.snapshot().criteria)).toEqual(Object.keys(accountCriteria));
		}
	);

	test('createCollection throws unknown-sort for an unknown initial sort before asking a source', () => {
		const loads = gatedLoader();
		const initial = { sort: [{ id: 'missing', direction: 'ascending' }] } as never;

		for (const source of [localSource(() => accounts), loads.loader, externalAt(accountQuery())]) {
			expect(errorCodeOf(() => accountCollection(source, { initial }))).toBe('unknown-sort');
		}

		expect(loads.calls).toEqual([]);
	});

	test.each([
		['invalid-page', { initial: { page: 0 } }],
		['invalid-page-size', { initial: { pageSize: 0 } }],
		['invalid-page-size', { pageSize: 1.5 }]
	])('createCollection throws %s for %o', (code, options) => {
		expect(
			errorCodeOf(() =>
				accountCollection(
					localSource(() => accounts),
					options
				)
			)
		).toBe(code);
	});

	test('an external page with an unknown sort sets the error status instead', () => {
		const sort = [{ id: 'missing', direction: 'ascending' }] as unknown as AccountQuery['sort'];
		const collection = accountCollection(externalAt(accountQuery({ sort })));

		expect(collection).toMatchObject({ status: 'error', error: { code: 'unknown-sort' } });
	});
});

describe('manual order', () => {
	test('moves an item at once and keeps the move', async () => {
		const collection = local(3);

		await collection.reorder(moveFirstToEnd, () => {});

		expect(keysOf(collection)).toEqual([2, 3, 1]);
	});

	test('rolls back and rethrows when apply rejects', async () => {
		const collection = local(3);
		const failure = collection.reorder(moveFirstToEnd, () => Promise.reject(new Error('nope')));

		expect(keysOf(collection)).toEqual([2, 3, 1]);
		await expect(failure).rejects.toThrow('nope');

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('clears when the query changes, and does not come back with the old query', async () => {
		const collection = local(3);

		await collection.reorder(moveFirstToEnd, () => {});
		collection.query.criteria.balance = { min: 0 };
		expect(keysOf(collection)).toEqual([1, 2, 3]);
		collection.query.criteria.balance = {};

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('a rollback after a query change does not bring an earlier order back', async () => {
		const collection = local(3);
		const second: ReorderIntent<number | string> = { activeId: 2, fromIndex: 0, toIndex: 2 };

		await collection.reorder(moveFirstToEnd, () => {});

		const failure = collection.reorder(second, () => Promise.reject(new Error('nope')));

		collection.query.criteria.balance = { min: 0 };
		expect(keysOf(collection)).toEqual([1, 2, 3]);
		await expect(failure).rejects.toThrow('nope');
		collection.query.criteria.balance = {};

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});

	test('canReorder is false while a sort applies, and reorder rejects without a manual order', async () => {
		const collection = local(3);

		expect(collection.canReorder).toBe(true);
		collection.query.sort = [{ id: 'name', direction: 'descending' }];
		expect(collection.canReorder).toBe(false);
		await expect(collection.reorder(moveFirstToEnd, () => {})).rejects.toMatchObject({
			code: 'reorder-unavailable'
		});
		collection.query.sort = [];

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});
});

describe('binding native controls', () => {
	test('bind: on the query drives the result', async () => {
		const screen = await render(CollectionBindHost);
		const names = () =>
			screen
				.getByRole('listitem')
				.elements()
				.map((element) => element.textContent);

		await userEvent.fill(screen.getByRole('searchbox', { name: 'Search' }), 'o');
		flushSync();
		expect(names()).toEqual(['Household', 'Travel']);
		await userEvent.selectOptions(screen.getByRole('combobox', { name: 'City' }), 'Stockholm');
		flushSync();

		expect(names()).toEqual(['Household']);
	});
});
