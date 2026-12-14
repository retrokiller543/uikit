import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import {
	accountCollection,
	accountQuery,
	accounts,
	cleanupCollections,
	gatedLoader,
	keysOf,
	type AccountCollection,
	type LoaderCall
} from '../test/collection-fixtures.svelte.js';

afterEach(cleanupCollections);

function setup(initialPage?: number) {
	const loads = gatedLoader();
	const collection = accountCollection(
		loads.loader,
		initialPage === undefined ? {} : { initial: { page: initialPage } }
	);

	return { ...loads, collection };
}

describe('loading', () => {
	test('loads the initial query with a plain snapshot, a signal and the cause', () => {
		const { calls, collection } = setup();

		expect(collection).toMatchObject({ status: 'loading', settled: false, cause: 'initialize' });
		expect(calls).toHaveLength(1);
		expect(calls[0]).toMatchObject({
			cause: 'initialize',
			query: accountQuery()
		});
		expect(calls[0].signal.aborted).toBe(false);
	});

	test('ignores a stale response, aborts it, and forwards the whole new query', async () => {
		const { calls, answer, collection } = setup();

		collection.query.criteria.q = 'save';
		flushSync();
		await answer(1, { items: [accounts[2]], total: 1 });
		await answer(0, { items: accounts.slice(0, 2), total: 3 });

		expect(calls[0].signal.aborted).toBe(true);
		expect(calls[1]).toMatchObject({ cause: 'criteria', query: { criteria: { q: 'save' } } });
		expect(keysOf(collection)).toEqual([3]);
		expect(collection).toMatchObject({ status: 'ready', settled: true });
	});

	test.each([
		[
			'sort',
			(collection: AccountCollection) => {
				collection.query.sort = [{ id: 'name', direction: 'ascending' }];
			}
		],
		[
			'page',
			(collection: AccountCollection) => {
				collection.query.page = 2;
			}
		],
		[
			'page-size',
			(collection: AccountCollection) => {
				collection.query.pageSize = 3;
			}
		]
	])('names a %s change as the cause', async (cause, change) => {
		const { calls, answer, collection } = setup();

		await answer(0, { items: accounts.slice(0, 2), total: 3 });
		change(collection);
		flushSync();

		expect(calls[1].cause).toBe(cause);
		expect(collection.cause).toBe(cause);
	});

	test('a copy of the query reaches the loader, so its changes stay out of the model', () => {
		const { calls, collection } = setup();

		calls[0].query.criteria.q = 'changed';
		calls[0].query.sort.push({ id: 'name', direction: 'ascending' });

		expect(collection.query.criteria.q).toBe('');
		expect(collection.query.sort).toEqual([]);
	});

	test('reloads the last valid page instead of relabelling an out-of-range response', async () => {
		const { calls, answer, collection } = setup(3);

		await answer(0, { items: [], total: 3 });
		await answer(1, { items: [accounts[2]], total: 3 });

		expect(calls.map((call) => call.query.page)).toEqual([3, 2]);
		expect(collection.result).toMatchObject({ page: 2, total: 3, from: 3, to: 3 });
		expect(keysOf(collection)).toEqual([3]);
	});

	test('reads the page on every query change, so criteria A, B, A still give page 1', async () => {
		const { calls, answer, collection } = setup(2);

		await answer(0, { items: [accounts[2]], total: 3 });
		collection.query.criteria.q = 'x';
		flushSync();
		collection.query.criteria.q = '';
		flushSync();

		expect(collection.query.page).toBe(1);
		expect(calls.at(-1)?.query.page).toBe(1);
	});

	test('settles an empty result and keeps its cause', async () => {
		const { answer, collection } = setup();

		await answer(0, { items: [], total: 0 });

		expect(collection).toMatchObject({ status: 'ready', settled: true, cause: 'initialize' });
		expect(collection.result).toMatchObject({ entries: [], total: 0, pages: 1, from: 0 });
	});
});

describe('a load that settles as the query changes, before effects ran', () => {
	/** Runs a function after a number of microtasks. An `await` would take several in a dev build. */
	function afterMicrotasks(count: number, run: () => void): void {
		if (count === 0) {
			run();
		} else {
			queueMicrotask(() => afterMicrotasks(count - 1, run));
		}
	}

	/**
	 * Settles a load, changes the query after `delay` microtasks and returns what the collection
	 * shows just before the effects of that change run, or `undefined` when the load was handled
	 * before the change.
	 */
	function changeAfter(delay: number, settle: (call: LoaderCall) => void) {
		const { calls, collection } = setup();

		settle(calls[0]);

		return new Promise<object | undefined>((done) => {
			afterMicrotasks(delay, () => {
				if (collection.status !== 'loading') {
					done(undefined);

					return;
				}

				queueMicrotask(() =>
					done({
						aborted: calls[0].signal.aborted,
						status: collection.status,
						error: collection.error,
						keys: keysOf(collection)
					})
				);
				collection.query.criteria.q = 'save';
			});
		});
	}

	test.each([
		[
			'response',
			(call: LoaderCall) => call.gate.resolve({ items: accounts.slice(0, 2), total: 3 })
		],
		['rejection', (call: LoaderCall) => call.gate.reject(new Error('offline'))]
	])('ignores the %s whenever it lands, with its signal not aborted yet', async (_name, settle) => {
		const seen: object[] = [];
		let shown = await changeAfter(0, settle);

		while (shown) {
			seen.push(shown);
			shown = await changeAfter(seen.length, settle);
		}

		expect(seen.length).toBeGreaterThan(0);
		expect(seen).toEqual(
			seen.map(() => ({ aborted: false, status: 'loading', error: undefined, keys: [] }))
		);
	});
});

describe('refresh', () => {
	test('shows refreshing once a result has settled', async () => {
		const { calls, answer, collection } = setup();

		await answer(0, { items: accounts.slice(0, 2), total: 3 });
		collection.refresh();

		expect(collection).toMatchObject({ status: 'refreshing', cause: 'refresh', settled: true });
		expect(calls[1].cause).toBe('refresh');
		await answer(1, { items: accounts.slice(1, 3), total: 3 });

		expect(keysOf(collection)).toEqual([2, 3]);
		expect(collection.status).toBe('ready');
	});

	test('shows loading before a result has settled, and aborts the pending load', () => {
		const { calls, collection } = setup();

		collection.refresh();

		expect(collection.status).toBe('loading');
		expect(calls[0].signal.aborted).toBe(true);
	});
});

describe('errors', () => {
	test('a rejected load sets the error status and keeps the error', async () => {
		const { fail, collection } = setup();
		const failure = new Error('offline');

		await fail(0, failure);

		expect(collection).toMatchObject({ status: 'error', error: failure, settled: false });
	});

	test('a rejection of a superseded load is ignored', async () => {
		const { fail, answer, collection } = setup();

		collection.query.criteria.q = 'save';
		flushSync();
		await fail(0, new Error('aborted'));
		await answer(1, { items: [accounts[2]], total: 1 });

		expect(collection).toMatchObject({ status: 'ready', error: undefined });
	});

	test.each([
		['items that are not an array', { items: 'nope', total: 1 }],
		['a missing page', undefined],
		['a fractional total', { items: [], total: 1.5 }],
		['a negative total', { items: [], total: -1 }],
		['more items than the page size', { items: accounts, total: 3 }]
	])('%s sets the error status with invalid-response', async (_name, page) => {
		const { answer, collection } = setup();

		await answer(0, page as never);

		expect(collection.status).toBe('error');
		expect(collection.error).toMatchObject({ name: 'CollectionError', code: 'invalid-response' });
	});

	test('a duplicate key in a response sets the error status with duplicate-key', async () => {
		const { answer, collection } = setup();

		await answer(0, { items: [accounts[0], accounts[0]], total: 2 });

		expect(collection.error).toMatchObject({ code: 'duplicate-key' });
	});
});

describe('lifecycle and reorder', () => {
	test('destroy aborts the load in flight and ignores later changes', async () => {
		const { calls, answer, collection } = setup();

		collection.destroy();
		collection.query.criteria.q = 'save';
		flushSync();
		await answer(0, { items: accounts.slice(0, 2), total: 3 });

		expect(calls[0].signal.aborted).toBe(true);
		expect(calls).toHaveLength(1);
		expect(collection.result.entries).toEqual([]);
	});

	test('reorder rejects while loading, and a new page clears the manual order', async () => {
		const { answer, collection } = setup();

		expect(collection.canReorder).toBe(false);
		await expect(
			collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => {})
		).rejects.toMatchObject({ code: 'reorder-unavailable' });
		await answer(0, { items: accounts.slice(0, 2), total: 2 });
		expect(collection.canReorder).toBe(true);
		await collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => {});
		expect(keysOf(collection)).toEqual([2, 1]);
		collection.refresh();
		expect(collection.canReorder).toBe(false);
		await answer(1, { items: accounts.slice(0, 2), total: 2 });

		expect(keysOf(collection)).toEqual([1, 2]);
	});
});
