import { expect, test } from 'vitest';
import { validateIds } from './ids.js';

test('returns the items when every id is non-empty and unique, string or number', () => {
	const items = [{ id: 'a' }, { id: 1 }];

	expect(validateIds(items, 'Thing')).toBe(items);
});

test('throws for an empty id and for a repeated id, naming the item', () => {
	expect(() => validateIds([{ id: 'a' }, { id: ' ' }], 'Thing')).toThrow(
		'Thing 1 needs a non-empty id.'
	);
	expect(() => validateIds([{ id: 1 }, { id: 1 }], 'Thing')).toThrow('Thing id "1" is not unique.');
});

test('throws for a NaN id, which never equals itself', () => {
	expect(() => validateIds([{ id: 'a' }, { id: NaN }], 'Thing')).toThrow(
		'Thing 1 needs an id that is not NaN.'
	);
});
