import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import {
	accountCollection,
	accountQuery,
	type AccountQuery,
	accounts,
	cleanupCollections,
	fiveAccounts,
	gatedLoader,
	intentLog,
	keysOf,
	type Account,
	type AccountCollection
} from '../test/collection-fixtures.svelte.js';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { CollectionIntent, SelectionOptions } from './types.js';
import { externalSource, localSource } from './sources.js';

let stops: (() => void)[] = [];

afterEach(() => {
	stops.forEach((stop) => stop());
	stops = [];
	cleanupCollections();
});

/** Runs a function in an effect of its own, as an app would, and returns how often it has run. */
function watch(run: () => void): () => number {
	let runs = 0;

	stops.push(
		$effect.root(() => {
			$effect(() => {
				runs += 1;
				run();
			});
		})
	);
	flushSync();

	return () => runs;
}

/** Changes every part of the query, one flush at a time. */
function changeQuery(collection: AccountCollection): void {
	const changes = [
		() => (collection.query.criteria.q = 'a'),
		() => (collection.query.criteria = { ...accountQuery().criteria, active: true }),
		() => (collection.query.sort = [{ id: 'name', direction: 'ascending' }]),
		() => (collection.query.pageSize = 1),
		() => (collection.query.page = 2)
	];

	for (const change of changes) {
		change();
		flushSync();
	}
}

const local = () => accountCollection(localSource(() => accounts));
const external = (
	onquery: (intent: CollectionIntent<AccountQuery>) => Promise<void> = intentLog().onquery
) =>
	accountCollection(
		externalSource({
			initial: { items: accounts.slice(0, 2), total: 3, query: accountQuery() },
			onquery
		})
	);

describe('writing from an effect', () => {
	const writes: [string, () => AccountCollection, (collection: AccountCollection) => void][] = [
		['query.page', local, (collection) => (collection.query.page = 2)],
		['query.pageSize', local, (collection) => (collection.query.pageSize = 3)],
		['reset', local, (collection) => collection.reset()],
		[
			'refresh',
			() => accountCollection(gatedLoader().loader),
			(collection) => collection.refresh()
		],
		[
			'restore',
			local,
			(collection) => collection.restore({ ...accountQuery(), pageSize: undefined! })
		],
		[
			'reconcile',
			external,
			(collection) => collection.reconcile({ items: [], total: 0, query: accountQuery() })
		],
		[
			'reconcile with the live query',
			external,
			(collection) => collection.reconcile({ items: [], total: 0, query: collection.query })
		],
		[
			'reorder',
			local,
			(collection) =>
				void collection.reorder({ activeId: 1, fromIndex: 0, toIndex: 1 }, () => Promise.resolve())
		]
	];

	test.each(writes)(
		'%s runs the effect once and leaves later query changes alone',
		async (_name, create, write) => {
			const collection = create();
			const runs = watch(() => write(collection));

			await Promise.resolve();
			flushSync();
			changeQuery(collection);

			expect(runs()).toBe(1);
			expect(collection.snapshot()).toEqual({
				criteria: { ...accountQuery().criteria, active: true },
				sort: [{ id: 'name', direction: 'ascending' }],
				pageSize: 1,
				page: 2
			});
		}
	);

	test('setting the page and reading it in one effect settles', () => {
		const collection = local();
		const runs = watch(() => {
			collection.query.page = 2;
			void collection.query.page;
		});

		expect(collection.query.page).toBe(2);
		expect(runs()).toBeLessThan(4);
	});

	test('a refresh from an effect does not load a later change twice', () => {
		const loads = gatedLoader();
		let token = $state(0);
		const collection = accountCollection((query, signal, cause) => {
			void token;

			return loads.loader(query, signal, cause);
		});

		watch(() => collection.refresh());
		collection.query.criteria.q = 'x';
		flushSync();
		token += 1;
		flushSync();

		expect(loads.calls.map((call) => call.cause)).toEqual(['initialize', 'refresh', 'criteria']);
	});
});

describe('what stays reactive', () => {
	test('an effect runs again when the snapshot it restores changes', () => {
		const collection = local();
		const saved = $state({ ...accountQuery(), page: 1 });
		const runs = watch(() => collection.restore(saved));

		saved.criteria.active = true;
		flushSync();

		expect(runs()).toBe(2);
		expect(collection.query.criteria.active).toBe(true);
	});

	test('an effect runs again when the page it reconciles gets other items', () => {
		const collection = external();
		const page = $state({ items: accounts.slice(0, 1), total: 1, query: accountQuery() });

		watch(() => collection.reconcile(page));
		expect(keysOf(collection)).toEqual([1]);
		page.items = accounts.slice(1, 2);
		flushSync();

		expect(keysOf(collection)).toEqual([2]);
	});

	test('an effect runs again when a row is added to a dropped page it reconciles', () => {
		const collection = external();
		const page = $state({
			items: accounts.slice(0, 1),
			total: 1,
			query: accountQuery(),
			revision: 0
		});

		collection.query.page = 2;
		flushSync();
		const runs = watch(() => collection.reconcile(page));
		page.items.push(accounts[1]);
		flushSync();

		expect(runs()).toBe(2);
	});

	test('an effect that sets one criterion does not undo a restore', () => {
		const collection = local();
		const term = $state({ value: 'a' });
		const runs = watch(() => (collection.query.criteria.q = term.value));

		collection.restore({ ...accountQuery(), criteria: { ...accountQuery().criteria, q: 'b' } });
		flushSync();

		expect(collection.query.criteria.q).toBe('b');
		expect(runs()).toBe(1);
	});

	test('an effect that sets one criterion does not undo a reconcile and sends no intent', () => {
		const log = intentLog();
		const collection = external(log.onquery);
		const runs = watch(() => (collection.query.criteria.q = 'old'));

		log.intents.length = 0;
		collection.reconcile({ items: [], total: 0, query: accountQuery() });
		flushSync();

		expect(collection.query.criteria.q).toBe('');
		expect(runs()).toBe(1);
		expect(log.intents).toEqual([]);
	});

	test('a restore removes a criterion the collection does not define', () => {
		const collection = local();

		collection.query.criteria = { ...accountQuery().criteria, stray: 1 } as never;
		collection.restore(accountQuery());

		expect(Object.keys(collection.query.criteria)).not.toContain('stray');
	});

	test('a reader of the criteria sees a restore', () => {
		const collection = local();
		const seen: unknown[] = [];

		watch(() => seen.push(collection.query.criteria.q));
		collection.restore({ ...accountQuery(), criteria: { ...accountQuery().criteria, q: 'b' } });
		flushSync();

		expect(seen).toEqual(['', 'b']);
	});

	test('an effect runs again when a row of the page it reconciles is replaced in place', () => {
		const collection = external();
		const page = $state({ items: accounts.slice(0, 1), total: 1, query: accountQuery() });

		watch(() => collection.reconcile(page));
		page.items[0] = accounts[1];
		flushSync();

		expect(keysOf(collection)).toEqual([2]);
	});

	test('readers of the page, the snapshot and the result see every write', () => {
		const collection = local();
		const seen: unknown[] = [];

		watch(() => {
			seen.push([collection.query.page, collection.snapshot().page, collection.result.page]);
		});
		collection.query.page = 2;
		flushSync();
		collection.query.pageSize = 1;
		flushSync();
		collection.restore({ ...accountQuery(), page: 2 });
		flushSync();

		expect(seen).toEqual([
			[1, 1, 1],
			[2, 2, 2],
			[1, 1, 1],
			[2, 2, 2]
		]);
	});
});

describe('assigned criteria', () => {
	function preset() {
		const mine = $state({ ...accountQuery().criteria, q: 'mine' });

		return mine;
	}

	const other = { ...accountQuery(), criteria: { ...accountQuery().criteria, q: 'other' } };

	test.each([
		['restore', local, (collection: AccountCollection) => collection.restore(other)],
		[
			'reconcile',
			external,
			(collection: AccountCollection) => collection.reconcile({ items: [], total: 0, query: other })
		],
		['reset', local, (collection: AccountCollection) => collection.reset()]
	])('%s leaves the assigned object alone', (_name, create, run) => {
		const collection = create();
		const mine = preset();

		collection.query.criteria = mine;
		run(collection);

		expect(mine.q).toBe('mine');
	});

	test('two collections given one object do not affect each other', () => {
		const first = local();
		const second = local();
		const shared = preset();

		first.query.criteria = shared;
		second.query.criteria = shared;
		first.query.criteria.q = 'first';

		expect(second.query.criteria.q).toBe('mine');
		expect(shared.q).toBe('mine');
	});
});

describe('selection in an effect', () => {
	function selecting(selection: SelectionOptions<Account> = {}) {
		const collection = accountCollection(
			localSource(() => fiveAccounts),
			{ selection }
		);

		return { collection, selection: collection.selection! };
	}

	test('clear does not make the effect depend on the selection or the query it reads', () => {
		const { collection, selection } = selecting();
		const runs = watch(() => {
			void collection.query.criteria.q;
			selection.clear();
		});

		selection.toggle(1, true);
		flushSync();

		expect([...selection.keys]).toEqual([1]);
		expect(runs()).toBe(1);
	});

	test('toggle depends only on what it passes in', () => {
		const { collection, selection } = selecting();
		const runs = watch(() => selection.toggle(1, true));

		selection.toggle(1, false);
		flushSync();
		collection.query.page = 2;
		flushSync();

		expect([...selection.keys]).toEqual([]);
		expect(runs()).toBe(1);
	});

	test('togglePage depends only on what it passes in', () => {
		const { collection, selection } = selecting();
		const runs = watch(() => selection.togglePage(true));

		selection.toggle(1, false);
		flushSync();
		collection.query.page = 2;
		flushSync();

		expect([...selection.keys]).toEqual([2]);
		expect(runs()).toBe(1);
	});

	test('a controlled app set is still read reactively where it is shown', () => {
		const app = $state({ keys: new Set<CollectionKey>() as ReadonlySet<CollectionKey> });
		const { selection } = selecting({
			value: () => app.keys,
			onchange: (next) => (app.keys = next)
		});
		const shown: boolean[] = [];

		watch(() => shown.push(selection.has(1)));
		selection.toggle(1, true);
		flushSync();

		expect(shown).toEqual([false, true]);
	});
});
