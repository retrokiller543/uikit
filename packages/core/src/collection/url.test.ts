import { expect, test } from 'vitest';
import {
	booleanCriterion,
	customCriterion,
	rangeCriterion,
	searchCriterion,
	selectCriterion,
	type CriterionDefinitions
} from './criteria.js';
import { sortBy, type SortDefinitions } from './sort.js';
import { fromSearchParams, toSearchParams, type SearchParamsOptions } from './url.js';
import { errorCodeOf, queryOf } from './test-helpers.fixtures.js';
import type { CollectionQuery } from './types.js';

/** An item the URL tests describe. */
type Account = {
	name: string;
	tier: number;
	tags: string[];
	active: boolean;
	balance: number;
	region: string;
};

const criteria: CriterionDefinitions<Account> = {
	q: searchCriterion<Account>({ label: 'Search', value: (account) => account.name }),
	tier: selectCriterion<Account, number>({
		label: 'Tier',
		value: (account) => account.tier,
		options: [
			{ value: 1, label: 'One' },
			{ value: 2, label: 'Two' }
		]
	}),
	tags: selectCriterion<Account, string>({
		label: 'Tags',
		value: (account) => account.tags,
		options: [
			{ value: 'a', label: 'A' },
			{ value: 'b', label: 'B' }
		],
		multiple: true
	}),
	active: booleanCriterion<Account>({ label: 'Active', value: (account) => account.active }),
	balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance }),
	region: customCriterion<Account, string>({
		label: 'Region',
		defaultValue: '',
		match: (account, value) => account.region === value,
		encode: (value) => [value],
		decode: (values) => values[0]
	})
};

const sorts: SortDefinitions<Account> = {
	name: sortBy({ label: 'Name', value: (account: Account) => account.name }),
	balance: sortBy({ label: 'Balance', value: (account: Account) => account.balance })
};

const options: SearchParamsOptions = { criteria, sorts, pageSize: 20 };

test('a query round-trips through every criterion kind', () => {
	const query: CollectionQuery = {
		criteria: {
			q: 'an',
			tier: 2,
			tags: ['a', 'b'],
			active: true,
			balance: { min: 10 },
			region: 'north'
		},
		sort: [
			{ id: 'name', direction: 'descending' },
			{ id: 'balance', direction: 'ascending' }
		],
		page: 3,
		pageSize: 50
	};

	const params = toSearchParams(query, options);

	expect(fromSearchParams(params, options)).toEqual(query);
});

test('a custom criterion without encode is left out', () => {
	const hidden: CriterionDefinitions<Account> = {
		hidden: customCriterion<Account, string>({
			label: 'Hidden',
			defaultValue: '',
			match: () => true
		})
	};
	const query = queryOf({ criteria: { hidden: 'x' } });

	expect(toSearchParams(query, { criteria: hidden, sorts, pageSize: 20 }).toString()).toBe('');
});

test('the default query writes no parameters', () => {
	const query = queryOf();

	expect(toSearchParams(query, options).toString()).toBe('');
});

test('a prefix is added to every parameter name', () => {
	const query = queryOf({ criteria: { q: 'an' }, sort: [{ id: 'name', direction: 'ascending' }] });

	const params = toSearchParams(query, { ...options, prefix: 'a.' });

	expect(params.get('a.q')).toBe('an');
	expect(params.get('a.sort')).toBe('name');
	expect(params.has('q')).toBe(false);
});

test('a sort parameter reads two keys with their directions', () => {
	const snapshot = fromSearchParams(new URLSearchParams('sort=name,-balance'), options);

	expect(snapshot).toEqual({
		sort: [
			{ id: 'name', direction: 'ascending' },
			{ id: 'balance', direction: 'descending' }
		]
	});
});

test('malformed page and size, an unknown sort id and an unknown option are dropped', () => {
	const params = new URLSearchParams('page=-1&size=0&sort=nope,name&tier=9');

	expect(fromSearchParams(params, options)).toEqual({
		sort: [{ id: 'name', direction: 'ascending' }]
	});
});

test('a page that is not a number is dropped without throwing', () => {
	const params = new URLSearchParams('page=x');

	expect(fromSearchParams(params, options)).toEqual({});
});

test('a page size of Infinity is written as all and read back', () => {
	const query = queryOf({ pageSize: Infinity });

	const params = toSearchParams(query, options);

	expect(params.get('size')).toBe('all');
	expect(fromSearchParams(new URLSearchParams('size=all'), options)).toEqual({
		pageSize: Infinity
	});
});

test('the largest safe page size round-trips through the codec', () => {
	const query = queryOf({ pageSize: Number.MAX_SAFE_INTEGER });

	const params = toSearchParams(query, options);

	expect(fromSearchParams(params, options)).toEqual({ pageSize: Number.MAX_SAFE_INTEGER });
});

test('a page size of Infinity is left out when it is the default', () => {
	const query = queryOf({ pageSize: Infinity });

	const params = toSearchParams(query, { criteria, sorts, pageSize: Infinity });

	expect(params.has('size')).toBe(false);
});

test('a criterion named page is reserved', () => {
	const reserved: CriterionDefinitions<Account> = {
		page: searchCriterion<Account>({ label: 'Page', value: (account) => account.name })
	};
	const query = queryOf({ criteria: { page: 'x' } });

	const code = errorCodeOf(() =>
		toSearchParams(query, { criteria: reserved, sorts, pageSize: 20 })
	);

	expect(code).toBe('reserved-criterion');
});

test('fromSearchParams rejects a criterion named sort', () => {
	const reserved: CriterionDefinitions<Account> = {
		sort: searchCriterion<Account>({ label: 'Sort', value: (account) => account.name })
	};

	const code = errorCodeOf(() =>
		fromSearchParams(new URLSearchParams('sort=name'), { criteria: reserved, sorts, pageSize: 20 })
	);

	expect(code).toBe('reserved-criterion');
});

test.each([
	['page 0', { page: 0, pageSize: 20 }, 'invalid-page'],
	['page 1.5', { page: 1.5, pageSize: 20 }, 'invalid-page'],
	['size -1', { page: 1, pageSize: -1 }, 'invalid-page-size'],
	['size NaN', { page: 1, pageSize: NaN }, 'invalid-page-size']
])('toSearchParams rejects %s', (_label, paging, expected) => {
	const query = queryOf(paging);

	const code = errorCodeOf(() => toSearchParams(query, options));

	expect(code).toBe(expected);
});

test('toSearchParams without a default page size writes the size', () => {
	const query = queryOf();

	const params = toSearchParams(query, { criteria, sorts });

	expect(params.get('size')).toBe('20');
});

test('toSearchParams rejects a sort id that has no definition', () => {
	const query = queryOf({ sort: [{ id: 'missing', direction: 'ascending' }] });

	const code = errorCodeOf(() => toSearchParams(query, options));

	expect(code).toBe('unknown-sort');
});

test('sort ids with commas, percent signs or a leading minus survive a round trip', () => {
	const odd: SortDefinitions<Account> = {
		'a,b': sortBy({ label: 'A', value: (account: Account) => account.name }),
		'-name': sortBy({ label: 'Name', value: (account: Account) => account.name }),
		'100%': sortBy({ label: 'Pct', value: (account: Account) => account.name })
	};
	const options: SearchParamsOptions = { criteria, sorts: odd, pageSize: 20 };
	const sort = [
		{ id: 'a,b', direction: 'ascending' as const },
		{ id: '-name', direction: 'ascending' as const },
		{ id: '100%', direction: 'descending' as const }
	];

	const params = toSearchParams(queryOf({ sort }), options);
	const restored = fromSearchParams(new URLSearchParams(params.toString()), options);

	expect(restored.sort).toEqual(sort);
});

test('a criterion named __proto__ survives a round trip', () => {
	const proto: CriterionDefinitions<Account> = {
		['__proto__']: searchCriterion<Account>({ label: 'Proto', value: (account) => account.name })
	};
	const options: SearchParamsOptions = { criteria: proto, sorts, pageSize: 20 };

	const restored = fromSearchParams(new URLSearchParams('__proto__=alice'), options);

	expect(Object.keys(restored.criteria ?? {})).toEqual(['__proto__']);
});
