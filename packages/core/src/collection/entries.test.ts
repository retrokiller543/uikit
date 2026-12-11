import { expect, test } from 'vitest';
import { createEntries } from './entries.js';
import { errorCodeOf } from './test-helpers.fixtures.js';
import type { CollectionKey } from './types.js';

/** An item with a key. */
type Row = { id: CollectionKey };

function keyAs(value: unknown): CollectionKey {
	return value as CollectionKey;
}

test('createEntries pairs each item with its key and its position', () => {
	const items: Row[] = [{ id: 'a' }, { id: 'b' }];

	const entries = createEntries(items, (item) => item.id);

	expect(entries).toEqual([
		{ item: { id: 'a' }, key: 'a', index: 0 },
		{ item: { id: 'b' }, key: 'b', index: 1 }
	]);
});

test('createEntries adds the offset to every index', () => {
	const items: Row[] = [{ id: 'a' }, { id: 'b' }];

	const indexes = createEntries(items, (item) => item.id, 20).map((entry) => entry.index);

	expect(indexes).toEqual([20, 21]);
});

test.each([
	['an object', {}],
	['a blank string', '  '],
	['NaN', NaN],
	['Infinity', Infinity]
])('createEntries rejects a key that is %s with invalid-key', (_label, value) => {
	const items: Row[] = [{ id: 'a' }];

	const code = errorCodeOf(() => createEntries(items, () => keyAs(value)));

	expect(code).toBe('invalid-key');
});

test('createEntries rejects a repeated key with duplicate-key', () => {
	const items: Row[] = [{ id: 'a' }, { id: 'a' }];

	const code = errorCodeOf(() => createEntries(items, (item) => item.id));

	expect(code).toBe('duplicate-key');
});

test('createEntries keeps the number 1 and the string "1" as different keys', () => {
	const items: Row[] = [{ id: 1 }, { id: '1' }];

	const keys = createEntries(items, (item) => item.id).map((entry) => entry.key);

	expect(keys).toEqual([1, '1']);
});

test('createEntries returns an empty list for no items', () => {
	const entries = createEntries<Row>([], (item) => item.id);

	expect(entries).toEqual([]);
});
