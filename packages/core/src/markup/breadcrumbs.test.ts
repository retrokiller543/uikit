import { describe, expect, it } from 'vitest';
import { resolveCurrentId } from './breadcrumbs.js';

describe('resolveCurrentId', () => {
	it('takes the item marked current', () => {
		expect(resolveCurrentId([{ id: 'a', current: true }, { id: 'b' }])).toBe('a');
	});

	it('takes the last item when none is marked', () => {
		expect(resolveCurrentId([{ id: 'a', current: false }, { id: 'b' }])).toBe('b');
	});

	it('has no current item in an empty trail', () => {
		expect(resolveCurrentId([])).toBeUndefined();
	});

	it.each([
		[[{ id: ' ' }], 'Breadcrumbs item at index 0 must have a non-empty id.'],
		[[{ id: 'a' }, { id: 'a' }], 'Breadcrumbs item id "a" must be unique.'],
		[
			[
				{ id: 'a', current: true },
				{ id: 'b', current: true }
			],
			'Breadcrumbs accepts at most one current item; received 2.'
		]
	])('rejects %j', (items, message) => {
		expect(() => resolveCurrentId(items)).toThrow(message);
	});
});
