import { describe, expect, it } from 'vitest';
import { rangeKeys, selectionState, setKeys, toggleKey } from './selection.js';
import { errorCodeOf } from './test-helpers.fixtures.js';

describe('toggleKey', () => {
	it('adds a key without changing the input set', () => {
		const selected = new Set(['a']);

		const next = toggleKey(selected, 'b', true);

		expect([...next]).toEqual(['a', 'b']);
		expect([...selected]).toEqual(['a']);
		expect(next).not.toBe(selected);
	});

	it('removes a key without changing the input set', () => {
		const selected = new Set(['a', 'b']);

		const next = toggleKey(selected, 'a', false);

		expect([...next]).toEqual(['b']);
		expect([...selected]).toEqual(['a', 'b']);
	});
});

describe('setKeys', () => {
	it('adds every key and leaves the input set alone', () => {
		const selected = new Set<string | number>(['a']);

		const next = setKeys(selected, ['b', 2], true);

		expect([...next]).toEqual(['a', 'b', 2]);
		expect([...selected]).toEqual(['a']);
	});

	it('removes every key and leaves the input set alone', () => {
		const selected = new Set(['a', 'b', 'c']);

		const next = setKeys(selected, ['a', 'c'], false);

		expect([...next]).toEqual(['b']);
		expect([...selected]).toEqual(['a', 'b', 'c']);
	});
});

describe('rangeKeys', () => {
	it('returns the keys between the anchor and the target in order, whichever comes first', () => {
		const ordered = ['a', 'b', 'c', 'd'];

		const range = rangeKeys(ordered, 'c', 'a');

		expect(range).toEqual(['a', 'b', 'c']);
	});

	it('includes both ends of a range that runs forwards', () => {
		const ordered = ['a', 'b', 'c', 'd'];

		const range = rangeKeys(ordered, 'b', 'd');

		expect(range).toEqual(['b', 'c', 'd']);
	});

	it('returns only the target when the anchor is not in the collection', () => {
		const ordered = ['a', 'b', 'c', 'd'];

		const range = rangeKeys(ordered, 'missing', 'd');

		expect(range).toEqual(['d']);
	});

	it('throws invalid-key when the target is not in the collection', () => {
		const ordered = ['a', 'b'];

		const code = errorCodeOf(() => rangeKeys(ordered, 'a', 'missing'));

		expect(code).toBe('invalid-key');
	});
});

describe('selectionState', () => {
	it('is some when only part of the eligible keys are selected', () => {
		const state = selectionState(new Set(['a']), ['a', 'b']);

		expect(state).toBe('some');
	});

	it('is all when every eligible key is selected', () => {
		const state = selectionState(new Set(['a']), ['a']);

		expect(state).toBe('all');
	});

	it('is none when no eligible key is selected', () => {
		const state = selectionState(new Set(['z']), ['a', 'b']);

		expect(state).toBe('none');
	});

	it('is none when there are no eligible keys', () => {
		const state = selectionState(new Set(['a']), []);

		expect(state).toBe('none');
	});

	it('ignores selected keys that are not eligible', () => {
		const state = selectionState(new Set(['a', 'z']), ['a', 'b']);

		expect(state).toBe('some');
	});
});
