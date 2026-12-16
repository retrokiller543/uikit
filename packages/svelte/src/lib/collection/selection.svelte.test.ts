import { flushSync } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import {
	accountCollection,
	accounts,
	cleanupCollections,
	fiveAccounts,
	type Account,
	type AccountCollection
} from '../test/collection-fixtures.svelte.js';
import { localSource } from './sources.js';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { SelectionChange } from './types.js';

afterEach(cleanupCollections);

/** A controlled app's selection, holding the given keys. */
function appSet(...keys: CollectionKey[]): { current: ReadonlySet<CollectionKey> } {
	return { current: new Set(keys) };
}

type Call = [ReadonlySet<CollectionKey>, SelectionChange];

function selecting(
	options: {
		items?: readonly Account[];
		selectable?: (account: Account) => boolean | string;
		pageSize?: number;
		controlled?: { current: ReadonlySet<CollectionKey> };
		accept?: boolean;
	} = {}
) {
	const calls: Call[] = [];
	const { controlled } = options;
	const collection = accountCollection(
		localSource(() => options.items ?? fiveAccounts),
		{
			pageSize: options.pageSize ?? 2,
			selection: {
				selectable: options.selectable,
				value: controlled ? () => controlled.current : undefined,
				onchange: (next, change) => {
					calls.push([next, change]);

					if (controlled && options.accept !== false) {
						controlled.current = next;
					}
				}
			}
		}
	);

	return { collection, selection: collection.selection!, calls };
}

function keys(collection: AccountCollection): CollectionKey[] {
	return [...collection.selection!.keys];
}

test('a collection without the option has no selection', () => {
	expect(accountCollection(localSource(() => accounts)).selection).toBeUndefined();
});

describe('uncontrolled', () => {
	test('toggles a row and reports it', () => {
		const { collection, selection, calls } = selecting();

		selection.toggle(1, true);
		selection.toggle(2, true);
		selection.toggle(1, false);

		expect(keys(collection)).toEqual([2]);
		expect(selection.has(2)).toBe(true);
		expect(calls.map(([, change]) => change)).toEqual([
			{ reason: 'row', key: 1 },
			{ reason: 'row', key: 2 },
			{ reason: 'row', key: 1 }
		]);
		expect([...calls[0][0]]).toEqual([1]);
	});

	test('does not report a change that changes nothing', () => {
		const { selection, calls } = selecting();

		selection.toggle(1, false);
		selection.toggle(1, true);
		selection.toggle(1, true);
		selection.clear();
		selection.clear();

		expect(calls.map(([, change]) => change.reason)).toEqual(['row', 'clear']);
	});

	test('the anchor is the row toggled last, and clear forgets it', () => {
		const { selection } = selecting();

		expect(selection.anchor).toBeUndefined();
		selection.toggle(2, true);
		selection.toggle(1, false);
		expect(selection.anchor).toBe(1);
		selection.clear();
		expect(selection.anchor).toBeUndefined();
	});
});

describe('ranges', () => {
	test.each([
		['backwards', 4, 2, [4, 2, 3]],
		['forwards', 2, 4, [2, 3, 4]]
	])('select from the anchor to the row in page order, %s', (_direction, from, to, expected) => {
		const { collection, selection, calls } = selecting({ pageSize: 5 });

		selection.toggle(from, true);
		selection.toggle(to, true, { range: true });

		expect(keys(collection)).toEqual(expected);
		expect(calls[1][1]).toEqual({ reason: 'range', key: to });
		expect(selection.anchor).toBe(to);
	});

	test('a range deselects when the row is deselected', () => {
		const { collection, selection } = selecting({ pageSize: 5 });

		selection.togglePage(true);
		selection.toggle(1, false);
		selection.toggle(4, false, { range: true });

		expect(keys(collection)).toEqual([5]);
	});

	test('skip rows that cannot be selected', () => {
		const { collection, selection } = selecting({
			pageSize: 5,
			selectable: (account) => account.id !== 3 || 'Locked'
		});

		selection.toggle(1, true);
		selection.toggle(5, true, { range: true });

		expect(keys(collection)).toEqual([1, 2, 4, 5]);
	});

	test('without an anchor, or with one on another page, change only the row', () => {
		const { collection, selection, calls } = selecting();

		selection.toggle(2, true, { range: true });
		collection.query.page = 2;
		selection.toggle(4, true, { range: true });

		expect(keys(collection)).toEqual([2, 4]);
		expect(calls.map(([, change]) => change.reason)).toEqual(['row', 'row']);
	});
});

describe('rows that cannot be selected', () => {
	const selectable = (account: Account) => (account.id === 2 ? 'Closed' : account.id !== 1);

	test('report false or a reason', () => {
		const { selection } = selecting({ selectable });

		expect(selection.eligibility(fiveAccounts[0])).toBe(false);
		expect(selection.eligibility(fiveAccounts[1])).toBe('Closed');
		expect(selection.eligibility(fiveAccounts[2])).toBe(true);
	});

	test('are not selected by toggle, or counted by the page', () => {
		const { selection, calls } = selecting({ selectable });

		selection.toggle(1, true);
		selection.toggle(2, true);
		selection.togglePage(true);

		expect(calls).toEqual([]);
		expect(selection.pageState).toBe('none');
	});

	test('an item that becomes ineligible stays selected, and can be deselected', () => {
		let locked = false;
		const { collection, selection } = selecting({
			selectable: (account) => !(locked && account.id === 1)
		});

		selection.toggle(1, true);
		locked = true;
		collection.query.page = 2;
		collection.query.page = 1;
		expect(selection.has(1)).toBe(true);
		selection.toggle(1, false);

		expect(selection.has(1)).toBe(false);
	});

	test('a page with none that can be selected has the state none', () => {
		const { selection, calls } = selecting({ selectable: () => false });

		selection.togglePage(true);

		expect(selection.pageState).toBe('none');
		expect(calls).toEqual([]);
	});
});

describe('a locked row that is selected', () => {
	function locked() {
		const lock = $state({ on: false });
		const result = selecting({
			pageSize: 5,
			selectable: (account) => !(lock.on && account.id === 3)
		});

		result.selection.togglePage(true);
		lock.on = true;
		flushSync();

		return result;
	}

	test('stays selected when the page is deselected', () => {
		const { collection, selection } = locked();

		expect(selection.pageState).toBe('all');
		selection.togglePage(false);

		expect(keys(collection)).toEqual([3]);
	});

	test('stays selected when a range is deselected', () => {
		const { collection, selection } = locked();

		selection.toggle(1, false);
		selection.toggle(5, false, { range: true });

		expect(keys(collection)).toEqual([3]);
	});

	test('can still be deselected itself', () => {
		const { collection, selection } = locked();

		selection.toggle(3, false);

		expect(keys(collection)).toEqual([1, 2, 4, 5]);
	});

	test('is deselected by clear', () => {
		const { collection, selection } = locked();

		selection.clear();

		expect(keys(collection)).toEqual([]);
	});
});

describe('page and other pages', () => {
	test('togglePage selects the eligible rows of the page and keeps the others', () => {
		const { collection, selection, calls } = selecting();

		collection.query.page = 3;
		selection.toggle(5, true);
		collection.query.page = 1;
		selection.togglePage(true);
		expect(selection.pageState).toBe('all');
		collection.query.page = 2;
		expect(selection.pageState).toBe('none');
		selection.toggle(3, true);
		expect(selection.pageState).toBe('some');
		selection.togglePage(false);

		expect(keys(collection)).toEqual([5, 1, 2]);
		expect(calls.map(([, change]) => change)).toEqual([
			{ reason: 'row', key: 5 },
			{ reason: 'page' },
			{ reason: 'row', key: 3 },
			{ reason: 'page' }
		]);
	});

	test('keys stay selected when their items vanish, and clear drops them all', () => {
		const items = $state([...fiveAccounts]);
		const { collection, selection } = selecting({ items });

		selection.toggle(1, true);
		items.splice(0, 1);
		expect(selection.has(1)).toBe(true);
		selection.toggle(2, true);
		selection.clear();

		expect(keys(collection)).toEqual([]);
	});

	test('an empty page changes nothing and never throws', () => {
		const { collection, selection, calls } = selecting({ items: [] });

		selection.togglePage(true);
		selection.togglePage(false);
		selection.toggle(1, true, { range: true });
		selection.toggle(1, false, { range: true });

		expect(collection.result.entries).toEqual([]);
		expect(selection.pageState).toBe('none');
		expect(calls).toEqual([]);
	});

	test('a key from another page can be deselected but not selected', () => {
		const { selection, calls, collection } = selecting();

		selection.toggle(1, true);
		collection.query.page = 2;
		selection.toggle(1, false, { range: true });
		selection.toggle(2, true, { range: true });
		selection.toggle(99, true);

		expect(keys(collection)).toEqual([]);
		expect(calls.map(([, change]) => change)).toEqual([
			{ reason: 'row', key: 1 },
			{ reason: 'row', key: 1 }
		]);
		expect(selection.anchor).toBe(1);
	});
});

describe('controlled', () => {
	test('shows the app set and proposes changes without keeping them', () => {
		const controlled = appSet(5);
		const { selection, calls } = selecting({ controlled, accept: false });

		selection.toggle(1, true);

		expect([...calls[0][0]]).toEqual([5, 1]);
		expect([...selection.keys]).toEqual([5]);
		expect(selection.has(1)).toBe(false);
	});

	test('a rejected proposal leaves the app set', () => {
		const controlled = appSet();
		const { selection, calls } = selecting({ controlled, accept: false });

		selection.togglePage(true);

		expect(calls).toHaveLength(1);
		expect([...calls[0][0]]).toEqual([1, 2]);
		expect(selection.pageState).toBe('none');
	});

	test('a deferred proposal takes effect when the app accepts it', () => {
		const controlled = appSet();
		const { selection, calls } = selecting({ controlled, accept: false });

		selection.toggle(1, true);
		expect(selection.has(1)).toBe(false);
		controlled.current = calls[0][0];

		expect(selection.has(1)).toBe(true);
	});

	test('an accepted proposal shows, and later proposals build on the app set', () => {
		const controlled = appSet(5);
		const { selection, calls } = selecting({ controlled });

		selection.toggle(1, true);
		controlled.current = new Set([5, 1, 4]);
		selection.toggle(1, false);

		expect([...calls[1][0]]).toEqual([5, 4]);
		expect([...selection.keys]).toEqual([5, 4]);
	});

	test('the app set can change on its own', () => {
		const state = $state(appSet());
		const { selection } = selecting({ controlled: state });

		state.current = new Set([1, 2]);

		expect(selection.pageState).toBe('all');
	});
});
