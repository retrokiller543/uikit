import { describe, expect, test } from 'vitest';
import { CollectionQueryState, type CollectionQueryInit } from './query.svelte.js';

type Values = { text: string };

function createState(
	overrides: Partial<CollectionQueryInit<Values, 'name'>> = {}
): CollectionQueryState<Values, 'name'> {
	return new CollectionQueryState<Values, 'name'>({
		criteria: { text: '' },
		sort: [],
		pageSize: 10,
		...overrides
	});
}

describe('page reset', () => {
	const changes: [string, (state: CollectionQueryState<Values, 'name'>) => void][] = [
		['a criterion change', (state) => (state.criteria.text = 'x')],
		['a criteria replacement', (state) => (state.criteria = { text: 'y' })],
		['a sort change', (state) => state.sort.push({ id: 'name', direction: 'ascending' })],
		['a page-size change', (state) => (state.pageSize = 20)]
	];

	test.each(changes)('%s puts page 3 back to 1 in the same read', (_name, change) => {
		const state = createState();

		state.page = 3;
		expect(state.page).toBe(3);
		change(state);

		expect(state.page).toBe(1);
	});

	test('a page set after a change sticks', () => {
		const state = createState();

		state.page = 3;
		state.criteria.text = 'x';
		state.page = 2;

		expect(state.page).toBe(2);
	});

	test('a criterion that goes A, B, A does not bring the old page back', () => {
		const state = createState();

		state.page = 3;
		state.criteria.text = 'x';
		expect(state.page).toBe(1);
		state.criteria.text = '';

		expect(state.page).toBe(1);
	});

	test('the starting page is kept', () => {
		const state = createState({ page: 4 });

		expect(state.page).toBe(4);
	});
});

describe('validation', () => {
	test.each([0, 1.5, -1])('page %s throws invalid-page', (page) => {
		const state = createState();

		expect(() => (state.page = page)).toThrow(expect.objectContaining({ code: 'invalid-page' }));
	});

	test.each([0, 2.5])('page size %s throws invalid-page-size', (pageSize) => {
		const state = createState();

		expect(() => (state.pageSize = pageSize)).toThrow(
			expect.objectContaining({ code: 'invalid-page-size' })
		);
	});

	test('Infinity is a valid page size', () => {
		const state = createState();

		state.pageSize = Infinity;

		expect(state.pageSize).toBe(Infinity);
	});

	test('the constructor validates the page and page size', () => {
		const create = (page: number, pageSize: number) => () => createState({ page, pageSize });

		expect(create(0, 10)).toThrow(expect.objectContaining({ code: 'invalid-page' }));
		expect(create(1, 0)).toThrow(expect.objectContaining({ code: 'invalid-page-size' }));
	});
});

describe('snapshot', () => {
	test('is a plain copy that later mutation does not affect', () => {
		const state = createState();
		const snapshot = state.snapshot();

		state.criteria.text = 'x';
		state.sort.push({ id: 'name', direction: 'descending' });

		expect(snapshot).toEqual({ criteria: { text: '' }, sort: [], page: 1, pageSize: 10 });
		expect(state.snapshot().criteria).toEqual({ text: 'x' });
	});
});
