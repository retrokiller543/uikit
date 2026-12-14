import { expect, test } from 'vitest';
import {
	compareValues,
	sortBy,
	sortEntries,
	type SortDefinition,
	type SortDefinitions
} from './sort.js';
import { entriesOf, errorCodeOf } from './test-helpers.fixtures.js';

/** An item the sort tests order. */
type Account = {
	name: string;
	city: string;
	balance: number | null;
	opened?: Date;
};

const definitions: SortDefinitions<Account> = {
	city: sortBy({ label: 'City', value: (account: Account) => account.city }),
	balance: sortBy({ label: 'Balance', value: (account: Account) => account.balance }),
	opened: sortBy({ label: 'Opened', value: (account: Account) => account.opened }),
	name: sortBy({
		label: 'Name',
		compare: (a: Account, b: Account) => a.name.length - b.name.length
	})
};

test('numbers sort with nulls last in both directions', () => {
	const items = [3, null, 1, 2].map((value) => ({ value }));
	const sortable: SortDefinitions<{ value: number | null }> = {
		value: sortBy({ label: 'Value', value: (item: { value: number | null }) => item.value })
	};

	const ascending = sortEntries(entriesOf(items), sortable, [
		{ id: 'value', direction: 'ascending' }
	]);
	const descending = sortEntries(entriesOf(items), sortable, [
		{ id: 'value', direction: 'descending' }
	]);

	expect(ascending.map((entry) => entry.item.value)).toEqual([1, 2, 3, null]);
	expect(descending.map((entry) => entry.item.value)).toEqual([3, 2, 1, null]);
});

test('equal values keep source order in both directions', () => {
	const items: Account[] = [
		{ name: 'first', city: 'Oslo', balance: 5 },
		{ name: 'second', city: 'Oslo', balance: 5 },
		{ name: 'third', city: 'Oslo', balance: 5 }
	];

	const ascending = sortEntries(entriesOf(items), definitions, [
		{ id: 'balance', direction: 'ascending' }
	]);
	const descending = sortEntries(entriesOf(items), definitions, [
		{ id: 'balance', direction: 'descending' }
	]);

	expect(ascending.map((entry) => entry.item.name)).toEqual(['first', 'second', 'third']);
	expect(descending.map((entry) => entry.item.name)).toEqual(['first', 'second', 'third']);
});

test('later keys break ties left by earlier keys', () => {
	const items: Account[] = [
		{ name: 'a', city: 'Oslo', balance: 10 },
		{ name: 'b', city: 'Bergen', balance: 20 },
		{ name: 'c', city: 'Oslo', balance: 30 },
		{ name: 'd', city: 'Bergen', balance: 40 }
	];

	const sorted = sortEntries(entriesOf(items), definitions, [
		{ id: 'city', direction: 'ascending' },
		{ id: 'balance', direction: 'descending' }
	]);

	expect(sorted.map((entry) => entry.item.name)).toEqual(['d', 'b', 'c', 'a']);
});

test('a custom compare orders the items', () => {
	const items: Account[] = [
		{ name: 'lengthy', city: 'Oslo', balance: 1 },
		{ name: 'mid', city: 'Oslo', balance: 2 },
		{ name: 'x', city: 'Oslo', balance: 3 }
	];

	const sorted = sortEntries(entriesOf(items), definitions, [
		{ id: 'name', direction: 'ascending' }
	]);

	expect(sorted.map((entry) => entry.item.name)).toEqual(['x', 'mid', 'lengthy']);
});

test('dates sort by their time', () => {
	const items: Account[] = [
		{ name: 'late', city: 'Oslo', balance: 1, opened: new Date('2026-03-01') },
		{ name: 'none', city: 'Oslo', balance: 2 },
		{ name: 'early', city: 'Oslo', balance: 3, opened: new Date('2025-07-15') }
	];

	const sorted = sortEntries(entriesOf(items), definitions, [
		{ id: 'opened', direction: 'ascending' }
	]);

	expect(sorted.map((entry) => entry.item.name)).toEqual(['early', 'late', 'none']);
});

test('strings sort through localeCompare', () => {
	const items: Account[] = [
		{ name: 'b', city: 'Stockholm', balance: 1 },
		{ name: 'a', city: 'Copenhagen', balance: 2 }
	];

	const sorted = sortEntries(entriesOf(items), definitions, [
		{ id: 'city', direction: 'ascending' }
	]);

	expect(sorted.map((entry) => entry.item.city)).toEqual(['Copenhagen', 'Stockholm']);
	expect(compareValues('b', 'a')).toBeGreaterThan(0);
});

test('an unknown sort id throws unknown-sort', () => {
	const items: Account[] = [{ name: 'a', city: 'Oslo', balance: 1 }];

	const code = errorCodeOf(() =>
		sortEntries(entriesOf(items), definitions, [{ id: 'missing', direction: 'ascending' }])
	);

	expect(code).toBe('unknown-sort');
});

test('sorting returns a new array and leaves the input unchanged', () => {
	const items: Account[] = [
		{ name: 'b', city: 'Oslo', balance: 1 },
		{ name: 'a', city: 'Oslo', balance: 2 }
	];
	const entries = entriesOf(items);
	const before = entries.map((entry) => entry.item.name);

	const sorted = sortEntries(entries, definitions, [{ id: 'balance', direction: 'descending' }]);

	expect(sorted).not.toBe(entries);
	expect(sorted.map((entry) => entry.item.name)).toEqual(['a', 'b']);
	expect(entries.map((entry) => entry.item.name)).toEqual(before);
});

test('booleans sort false before true', () => {
	expect(compareValues(false, true)).toBeLessThan(0);
	expect(compareValues(true, false)).toBeGreaterThan(0);
	expect(compareValues(true, true)).toBe(0);
});

test('infinite values tie instead of producing NaN', () => {
	expect(compareValues(Infinity, Infinity)).toBe(0);
	expect(compareValues(-Infinity, -Infinity)).toBe(0);
	expect(compareValues(-Infinity, Infinity)).toBeLessThan(0);
});

test('a later key breaks a tie at Infinity on the first key', () => {
	const items: Account[] = [
		{ name: 'a', city: 'Oslo', balance: Infinity },
		{ name: 'b', city: 'Bergen', balance: Infinity },
		{ name: 'c', city: 'Aker', balance: Infinity }
	];

	const sorted = sortEntries(entriesOf(items), definitions, [
		{ id: 'balance', direction: 'ascending' },
		{ id: 'city', direction: 'ascending' }
	]);

	expect(sorted.map((entry) => entry.item.name)).toEqual(['c', 'b', 'a']);
});

test('an invalid date counts as missing and sorts last', () => {
	const items: Account[] = [
		{ name: 'bad', city: 'Oslo', balance: 1, opened: new Date('nope') },
		{ name: 'ok', city: 'Oslo', balance: 2, opened: new Date('2026-03-01') }
	];

	const sorted = sortEntries(entriesOf(items), definitions, [
		{ id: 'opened', direction: 'ascending' }
	]);

	expect(sorted.map((entry) => entry.item.name)).toEqual(['ok', 'bad']);
});

test('a sort definition needs a value or a compare', () => {
	// @ts-expect-error a definition with neither is rejected
	const neither: SortDefinition<Account> = { label: 'X' };

	expect(neither.label).toBe('X');
});

test('mixed types order numbers, dates, booleans, then text, so the order is transitive', () => {
	const date = new Date(0);

	const values = ['11', true, date, 10, 2].sort(compareValues);

	expect(values).toEqual([2, 10, date, true, '11']);
});

test('a comparator that returns NaN ties and lets the next key decide', () => {
	const tied: SortDefinitions<{ name: string; weight: number }> = {
		weight: sortBy({
			label: 'Weight',
			compare: (a: { weight: number }, b: { weight: number }) => a.weight - b.weight
		}),
		name: sortBy({ label: 'Name', value: (item: { name: string }) => item.name })
	};
	const items = [
		{ name: 'b', weight: Infinity },
		{ name: 'a', weight: Infinity }
	];

	const sorted = sortEntries(entriesOf(items), tied, [
		{ id: 'weight', direction: 'ascending' },
		{ id: 'name', direction: 'ascending' }
	]);

	expect(sorted.map((entry) => entry.item.name)).toEqual(['a', 'b']);
});
