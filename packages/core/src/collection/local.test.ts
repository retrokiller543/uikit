import { expect, test } from 'vitest';
import type { CriterionDefinitions } from './criteria.js';
import { searchCriterion, selectCriterion } from './criteria.js';
import { queryLocal } from './local.js';
import { sortBy, type SortDefinitions } from './sort.js';
import { queryOf } from './test-helpers.fixtures.js';
import type { CollectionQuery } from './types.js';

/** The status of a row. */
type Status = 'open' | 'closed';

/** An item the in-memory query tests run over. */
type Row = {
	id: number;
	name: string;
	status: Status;
	balance: number;
};

const rows: Row[] = Array.from({ length: 45 }, (_, position) => {
	const id = position + 1;

	return {
		id,
		name: `Item ${id}`,
		status: id % 2 === 0 ? 'closed' : 'open',
		balance: id * 10
	};
});

const criteria: CriterionDefinitions<Row> = {
	name: searchCriterion<Row>({ label: 'Name', value: (row) => row.name }),
	status: selectCriterion<Row, Status>({
		label: 'Status',
		value: (row) => row.status,
		options: [
			{ value: 'open', label: 'Open' },
			{ value: 'closed', label: 'Closed' }
		]
	})
};

const sorts: SortDefinitions<Row> = {
	id: sortBy<Row>({ label: 'Id', value: (row) => row.id }),
	balance: sortBy<Row>({ label: 'Balance', value: (row) => row.balance })
};

const byId: CollectionQuery['sort'] = [{ id: 'id', direction: 'ascending' }];

function run(input: CollectionQuery) {
	return queryLocal({
		items: rows,
		key: (row) => row.id,
		criteria,
		sorts,
		query: input
	});
}

test('queryLocal shows the third page of 20 with 5 entries from 41 to 45', () => {
	const result = run(queryOf({ sort: byId, page: 3 }));

	expect(result.entries.map((entry) => entry.key)).toEqual([41, 42, 43, 44, 45]);
	expect(result.total).toBe(45);
	expect(result.page).toBe(3);
	expect(result.pages).toBe(3);
	expect(result.from).toBe(41);
	expect(result.to).toBe(45);
});

test('queryLocal clamps a page past the last page to the last page', () => {
	const result = run(queryOf({ sort: byId, page: 9 }));

	expect(result.page).toBe(3);
	expect(result.entries).toHaveLength(5);
	expect(result.from).toBe(41);
	expect(result.to).toBe(45);
});

test('queryLocal filters by search and select before sorting and paging', () => {
	const result = run(
		queryOf({
			criteria: { name: 'item 1', status: 'open' },
			sort: [{ id: 'balance', direction: 'descending' }],
			page: 2,
			pageSize: 2
		})
	);

	expect(result.total).toBe(6);
	expect(result.pages).toBe(3);
	expect(result.entries.map((entry) => entry.key)).toEqual([15, 13]);
	expect(result.from).toBe(3);
	expect(result.to).toBe(4);
});

test('queryLocal shows every item on one page when the page size is Infinity', () => {
	const result = run(queryOf({ sort: byId, pageSize: Infinity }));

	expect(result.entries).toHaveLength(45);
	expect(result.pages).toBe(1);
	expect(result.page).toBe(1);
	expect(result.from).toBe(1);
	expect(result.to).toBe(45);
});

test('queryLocal does not mutate the items or the query', () => {
	const itemsBefore = structuredClone(rows);
	const queryInput = queryOf({
		criteria: { name: 'item', status: 'closed' },
		sort: [{ id: 'balance', direction: 'descending' }],
		page: 2
	});
	const queryBefore = structuredClone(queryInput);

	run(queryInput);

	expect(rows).toEqual(itemsBefore);
	expect(queryInput).toEqual(queryBefore);
});
