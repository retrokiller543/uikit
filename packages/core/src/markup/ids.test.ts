import { describe, expect, it } from 'vitest';
import { validateIds } from './ids.js';

describe('validateIds', () => {
	it('returns the items it was given when every id is usable', () => {
		const items = [{ id: 0 }, { id: '0 ' }, { id: 'a' }];

		expect(validateIds(items, 'Item')).toBe(items);
	});

	it('accepts an empty list', () => {
		expect(validateIds([], 'Item')).toEqual([]);
	});

	it.each([
		[[{ id: '' }], 'Item 0 needs a non-empty id.'],
		[[{ id: 'a' }, { id: '  ' }], 'Item 1 needs a non-empty id.'],
		[[{ id: Number.NaN }], 'Item 0 needs an id that is not NaN.'],
		[[{ id: 'a' }, { id: 'a' }], 'Item id "a" is not unique.']
	])('rejects %j', (items, message) => {
		expect(() => validateIds<{ id: string | number }>(items, 'Item')).toThrow(message);
	});
});
