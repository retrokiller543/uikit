import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import {
	accountCollection,
	accountQuery,
	accounts,
	cleanupCollections,
	errorCodeOf,
	gatedLoader,
	intentLog,
	keysOf,
	type Account,
	type AccountCollection,
	type AccountQuery
} from '../test/collection-fixtures.svelte.js';
import { externalSource } from './sources.js';
import type { ExternalPage } from './types.js';

afterEach(cleanupCollections);

function setup(revision?: number) {
	const log = intentLog();
	const initialQuery = accountQuery();
	const collection = accountCollection(
		externalSource({
			initial: { items: accounts.slice(0, 2), total: 3, query: initialQuery, revision },
			onquery: log.onquery
		})
	);

	return { ...log, initialQuery, collection };
}

function search(collection: AccountCollection, text: string): void {
	collection.query.criteria.q = text;
	flushSync();
}

describe('intents', () => {
	test('shows the initial page without asking', () => {
		const { intents, collection } = setup();

		expect(collection).toMatchObject({ status: 'ready', settled: true });
		expect(keysOf(collection)).toEqual([1, 2]);
		expect(intents).toEqual([]);
	});

	test('emits an intent on a query change and reconciles without asking again', () => {
		const { intents, initialQuery, collection } = setup();

		search(collection, 'save');

		expect(collection.status).toBe('loading');
		expect(keysOf(collection)).toEqual([1, 2]);
		expect(intents).toEqual([
			{
				previous: initialQuery,
				query: accountQuery({ criteria: { ...initialQuery.criteria, q: 'save' } }),
				cause: 'criteria',
				revision: 1
			}
		]);
		collection.reconcile({
			query: accountQuery({ criteria: { ...initialQuery.criteria, q: 'save' } }),
			items: [accounts[2]],
			total: 1
		});
		flushSync();

		expect(collection).toMatchObject({ status: 'ready', settled: true });
		expect(keysOf(collection)).toEqual([3]);
		expect(intents).toHaveLength(1);
	});

	test('the revision counts on from the initial page', () => {
		const { intents, collection } = setup(7);

		search(collection, 'save');
		collection.refresh();

		expect(intents.map((intent) => [intent.revision, intent.cause])).toEqual([
			[8, 'criteria'],
			[9, 'refresh']
		]);
	});
});

describe('reconcile', () => {
	test('drops a page older than the latest intent and checks against the page size', () => {
		const { intents, collection } = setup();

		search(collection, 'save');

		const revision = intents[0].revision;

		collection.reconcile({
			revision: revision - 1,
			query: accountQuery(),
			items: [accounts[0]],
			total: 3
		});
		expect(collection.query.criteria.q).toBe('save');
		collection.reconcile({
			revision,
			query: accountQuery({ criteria: { ...accountQuery().criteria, q: 'save' }, pageSize: 3 }),
			items: [accounts[1], accounts[2], accounts[0]],
			total: 3
		});

		expect(collection.query.pageSize).toBe(3);
		expect(collection.result.entries).toHaveLength(3);
		expect(collection.status).toBe('ready');
	});

	test('an invalid page sets the error status with invalid-response', () => {
		const { collection } = setup();

		collection.reconcile({ query: accountQuery(), items: accounts, total: 3 });

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-response' });
	});

	test('clears the manual order', async () => {
		const { collection } = setup();

		await collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => {});
		expect(keysOf(collection)).toEqual([2, 1]);
		collection.reconcile({ query: accountQuery(), items: accounts.slice(0, 2), total: 3 });

		expect(keysOf(collection)).toEqual([1, 2]);
	});

	test('throws unsupported-source on a loader collection', () => {
		const collection = accountCollection(gatedLoader().loader);

		expect(
			errorCodeOf(() => collection.reconcile({ query: accountQuery(), items: [], total: 0 }))
		).toBe('unsupported-source');
	});
});

describe('errors', () => {
	test('a rejection from the latest intent sets the error status', async () => {
		const { fail, collection } = setup();
		const failure = new Error('route failed');

		search(collection, 'save');
		await fail(0, failure);

		expect(collection).toMatchObject({ status: 'error', error: failure });
	});

	test('a rejection from a superseded intent is ignored', async () => {
		const { fail, collection } = setup();

		search(collection, 'save');
		search(collection, 'trav');
		await fail(0, new Error('superseded'));

		expect(collection).toMatchObject({ status: 'loading', error: undefined });
	});
});

describe('initial page and lifecycle', () => {
	function created(initial: ExternalPage<Account, AccountQuery>, onquery = intentLog().onquery) {
		return accountCollection(externalSource({ initial, onquery }));
	}

	test('too many initial items set the error status with invalid-response', () => {
		const collection = created({ items: accounts, total: 3, query: accountQuery() });

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-response' });
	});

	test('a bad initial total sets the error status with invalid-response', () => {
		const collection = created({ items: [], total: -1, query: accountQuery() });

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-response' });
	});

	test('an initial query with page 0 sets the error status and does not throw', () => {
		const collection = created({ items: [], total: 0, query: accountQuery({ page: 0 }) });

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ code: 'invalid-page' });
	});

	test('a source that throws at once sets the error status', () => {
		const failure = new Error('sync failure');
		const collection = created(
			{ items: accounts.slice(0, 2), total: 3, query: accountQuery() },
			() => {
				throw failure;
			}
		);

		search(collection, 'save');

		expect(collection).toMatchObject({ status: 'error', error: failure });
	});

	test('destroy stops intents, and a page reconciled afterwards still shows', () => {
		const { intents, initialQuery, collection } = setup();

		collection.destroy();
		search(collection, 'save');

		expect(intents).toEqual([]);
		collection.reconcile({
			query: { ...initialQuery, criteria: { ...initialQuery.criteria, q: 'save' } },
			items: [accounts[2]],
			total: 1
		});

		expect(keysOf(collection)).toEqual([3]);
		expect(intents).toEqual([]);
	});
});
