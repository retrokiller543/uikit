import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import {
	accountCollection,
	accountQuery,
	accounts,
	cleanupCollections,
	externalCollection,
	gatedLoader,
	intentLog,
	keysOf
} from '../test/collection-fixtures.svelte.js';
import { localSource } from './sources.js';

afterEach(cleanupCollections);

const emptyPage = { items: [], total: 0, query: accountQuery() };

function externalOn(initial: unknown) {
	const log = intentLog();
	const collection = externalCollection(initial as never, log.onquery);

	return { ...log, collection };
}

describe('a page tagged with the latest revision', () => {
	test('does not undo a query edit the effects have not asked for yet', () => {
		const page = {
			items: accounts.slice(0, 2),
			total: 5,
			query: accountQuery({ page: 2 }),
			revision: 4
		};
		const { intents, collection } = externalOn(page);

		collection.query.page = 3;
		collection.reconcile(page);
		flushSync();

		expect(collection.query.page).toBe(3);
		expect(intents.map((intent) => intent.query.page)).toEqual([3]);
	});

	test('is still shown after destroy and a query edit', () => {
		const { collection } = externalOn({ ...emptyPage, revision: 4 });

		collection.destroy();
		collection.query.criteria.q = 'save';
		collection.reconcile({
			items: [accounts[2]],
			total: 1,
			query: accountQuery({ criteria: { ...accountQuery().criteria, q: 'save' } }),
			revision: 4
		});

		expect(keysOf(collection)).toEqual([3]);
	});

	test('is taken when the page size differs from the one asked for', () => {
		const { collection } = externalOn({
			items: accounts.slice(0, 2),
			total: 3,
			query: accountQuery(),
			revision: 4
		});

		collection.reconcile({
			items: accounts,
			total: 3,
			query: accountQuery({ pageSize: 3 }),
			revision: 4
		});

		expect(keysOf(collection)).toEqual([1, 2, 3]);
	});
});

describe('a page that is not a page', () => {
	test.each([null, undefined])('%s as the initial page ends as invalid-response', (initial) => {
		const { collection } = externalOn(initial);

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-response' });
	});

	test('a null page reconciled ends as invalid-response', () => {
		const { collection } = externalOn(emptyPage);

		collection.reconcile(null as never);

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-response' });
	});

	test('a page without a query ends as invalid-response and keeps the query', () => {
		const { collection } = externalOn(emptyPage);

		collection.query.criteria.q = 'save';
		collection.reconcile({ items: [], total: 0 } as never);

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-response' });
		expect(collection.query.criteria.q).toBe('save');
	});

	test('a stale page without a query is dropped', () => {
		const { collection } = externalOn({ ...emptyPage, revision: 4 });

		collection.reconcile({ items: [], total: 0, revision: 3 } as never);

		expect(collection.status).toBe('ready');
		expect(collection.error).toBeUndefined();
	});
});

test('destroy from the abort listener of the previous load never starts the superseded load', async () => {
	const { calls, answer, loader } = gatedLoader();
	const collection = accountCollection(loader);

	calls[0].signal.addEventListener('abort', () => collection.destroy());
	collection.query.criteria.q = 'save';
	flushSync();
	await answer(0, { items: accounts.slice(0, 2), total: 3 });

	expect(calls).toHaveLength(1);
	expect(collection.result.entries).toEqual([]);
});

test('refresh from the abort listener of the previous load never starts the superseded load', async () => {
	const { calls, answer, loader } = gatedLoader();
	const collection = accountCollection(loader);

	calls[0].signal.addEventListener('abort', () => collection.refresh(), { once: true });
	collection.query.criteria.q = 'save';
	flushSync();

	expect(calls).toHaveLength(2);
	expect(calls[1].cause).toBe('refresh');

	await answer(1, { items: [accounts[2]], total: 1 });

	expect(keysOf(collection)).toEqual([3]);
	expect(collection.status).toBe('ready');
});

test('a reorder on a sorted local list with duplicate keys is unavailable', async () => {
	const collection = accountCollection(localSource(() => [accounts[0], accounts[0]]));

	collection.query.sort = [{ id: 'name', direction: 'ascending' }];

	await expect(
		collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => {})
	).rejects.toMatchObject({ code: 'reorder-unavailable' });
});
