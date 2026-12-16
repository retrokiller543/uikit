import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import {
	accountCollection,
	accountQuery,
	cleanupCollections,
	fiveAccounts,
	gatedLoader,
	intentLog,
	keysOf,
	type AccountCollection
} from '../test/collection-fixtures.svelte.js';
import { externalSource } from './sources.js';

afterEach(cleanupCollections);

const pageOne = fiveAccounts.slice(0, 2);
const pageTwo = fiveAccounts.slice(2, 4);

/** A collection that shows page 1 and a function that loads and shows page 2. */
type Paged = { collection: AccountCollection; showPageTwo: () => Promise<void> };

async function loaded(): Promise<Paged> {
	const log = gatedLoader();
	const collection = accountCollection(log.loader, { selection: {} });

	await log.answer(0, { items: pageOne, total: 5 });

	return {
		collection,
		async showPageTwo() {
			collection.query.page = 2;
			flushSync();
			await log.answer(1, { items: pageTwo, total: 5 });
		}
	};
}

async function external(): Promise<Paged> {
	const log = intentLog();
	const collection = accountCollection(
		externalSource({
			initial: { items: pageOne, total: 5, query: accountQuery() },
			onquery: log.onquery
		}),
		{ selection: {} }
	);

	return {
		collection,
		async showPageTwo() {
			collection.query.page = 2;
			flushSync();
			collection.reconcile({
				items: pageTwo,
				total: 5,
				query: accountQuery({ page: 2 }),
				revision: log.intents[0].revision
			});
		}
	};
}

describe.each([
	['a loader', loaded],
	['an external source', external]
])('selection across page loads with %s', (_name, create) => {
	test('keeps the keys of page 1 selected and counts only the rows of page 2', async () => {
		const { collection, showPageTwo } = await create();
		const selection = collection.selection!;

		selection.togglePage(true);
		await showPageTwo();

		expect(keysOf(collection)).toEqual([3, 4]);
		expect([...selection.keys]).toEqual([1, 2]);
		expect(selection.pageState).toBe('none');
		selection.toggle(3, true);
		expect(selection.pageState).toBe('some');
		selection.toggle(4, true);
		expect(selection.pageState).toBe('all');
	});

	test('a range does not cross pages', async () => {
		const { collection, showPageTwo } = await create();
		const selection = collection.selection!;

		selection.toggle(1, true);
		await showPageTwo();
		selection.toggle(4, true, { range: true });

		expect([...selection.keys]).toEqual([1, 4]);
	});

	test('keys of page 1 are not selectable from page 2, but can be deselected', async () => {
		const { collection, showPageTwo } = await create();
		const selection = collection.selection!;

		selection.toggle(1, true);
		await showPageTwo();
		selection.toggle(2, true);
		selection.toggle(1, false);

		expect([...selection.keys]).toEqual([]);
	});
});
