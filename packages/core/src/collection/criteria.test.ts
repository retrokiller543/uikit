import { expect, test } from 'vitest';
import { errorCodeOf } from './test-helpers.fixtures.js';
import {
	activeCriteria,
	booleanCriterion,
	customCriterion,
	matchesCriteria,
	rangeCriterion,
	searchCriterion,
	selectCriterion,
	type CriterionDefinitions
} from './criteria.js';

/** An item the criteria tests filter. */
type Item = {
	name: string;
	city: string;
	tags: string[];
	active: boolean;
	balance: number;
	owner?: { city: string };
};

function item(overrides: Partial<Item> & Pick<Item, 'name'>): Item {
	return {
		city: 'Malmö',
		tags: [],
		active: false,
		balance: 0,
		...overrides
	};
}

const anna = item({
	name: 'Anna',
	city: 'Malmö',
	tags: ['vip'],
	active: true,
	balance: 10,
	owner: { city: 'Lund' }
});
const bo = item({ name: 'Bo', city: 'Lund', tags: ['new'], active: false, balance: 5 });
const cy = item({
	name: 'Cy',
	city: 'Helsingborg',
	tags: ['vip', 'new'],
	active: true,
	balance: 20
});

const cityBase = {
	label: 'City',
	value: (i: Item) => i.city,
	options: [
		{ value: 'Malmö', label: 'Malmö' },
		{ value: 'Lund', label: 'Lund' }
	]
};
const cityCriterion = selectCriterion<Item, string>(cityBase);
const citiesCriterion = selectCriterion<Item, string>({ ...cityBase, multiple: true });
const balanceCriterion = rangeCriterion<Item>({ label: 'Balance', value: (i) => i.balance });

test('search matches case-insensitively and ignores surrounding spaces', () => {
	const criterion = searchCriterion<Item>({ label: 'Name', value: (i) => i.name });

	expect(criterion.match(anna, '  ANN ')).toBe(true);
	expect(criterion.match(bo, '  ANN ')).toBe(false);
});

test('search matches an owner city through an accessor list without throwing on a missing owner', () => {
	const criterion = searchCriterion<Item>({
		label: 'Name or owner city',
		value: [(i) => i.name, (i) => i.owner?.city]
	});

	expect(criterion.match(anna, 'lund')).toBe(true);
	expect(criterion.match(bo, 'lund')).toBe(false);
});

test('search with an empty value is inactive', () => {
	const criterion = searchCriterion<Item>({ label: 'Name', value: (i) => i.name });

	expect(criterion.active('')).toBe(false);
});

test('single select matches only the selected option', () => {
	expect(cityCriterion.match(anna, 'Malmö')).toBe(true);
	expect(cityCriterion.match(bo, 'Malmö')).toBe(false);
});

test('multiple select matches when any selected value matches', () => {
	expect(citiesCriterion.match(anna, ['Malmö', 'Lund'])).toBe(true);
	expect(citiesCriterion.match(bo, ['Malmö', 'Lund'])).toBe(true);
	expect(citiesCriterion.match(cy, ['Malmö', 'Lund'])).toBe(false);
});

test('multiple select with an array accessor matches when the tags intersect', () => {
	const criterion = selectCriterion<Item, string>({
		label: 'Tag',
		value: (i) => i.tags,
		options: [
			{ value: 'vip', label: 'VIP' },
			{ value: 'new', label: 'New' }
		],
		multiple: true
	});

	expect(criterion.match(anna, ['vip'])).toBe(true);
	expect(criterion.match(bo, ['vip'])).toBe(false);
	expect(criterion.match(cy, ['vip'])).toBe(true);
});

test('select with no selection is inactive', () => {
	expect(cityCriterion.active(null)).toBe(false);
	expect(citiesCriterion.active([])).toBe(false);
});

test('select decodes a value back to its option type', () => {
	const criterion = selectCriterion<Item, number>({
		label: 'Balance',
		value: (i) => i.balance,
		options: [{ value: 2, label: 'Two' }]
	});

	expect(criterion.decode?.(['2'])).toBe(2);
});

test('select options that share a text are rejected as ambiguous', () => {
	const code = errorCodeOf(() =>
		selectCriterion<Item, string | number>({
			label: 'Mixed',
			value: (i) => i.balance,
			options: [
				{ value: 1, label: 'Number' },
				{ value: '1', label: 'Text' }
			]
		})
	);

	expect(code).toBe('ambiguous-option');
});

test('an inherited property is not a criterion value', () => {
	const definitions: CriterionDefinitions<Item> = {
		toString: searchCriterion<Item>({ label: 'Name', value: (i) => i.name })
	};

	const matches = matchesCriteria(anna, definitions, {});
	const active = activeCriteria(definitions, {});

	expect(matches).toBe(true);
	expect(active).toEqual([]);
});

test('boolean true matches active items and null matches all items', () => {
	const criterion = booleanCriterion<Item>({ label: 'Active', value: (i) => i.active });
	const definitions: CriterionDefinitions<Item> = { active: criterion };

	expect(matchesCriteria(anna, definitions, { active: true })).toBe(true);
	expect(matchesCriteria(bo, definitions, { active: true })).toBe(false);
	expect(matchesCriteria(anna, definitions, { active: null })).toBe(true);
	expect(matchesCriteria(bo, definitions, { active: null })).toBe(true);
});

test('range bounds are inclusive', () => {
	const criterion = balanceCriterion;

	expect(criterion.match(anna, { min: 10 })).toBe(true);
	expect(criterion.match(bo, { min: 10 })).toBe(false);
	expect(criterion.match(anna, { max: 10 })).toBe(true);
	expect(criterion.match(cy, { max: 10 })).toBe(false);
	expect(criterion.match(anna, { min: 10, max: 10 })).toBe(true);
	expect(criterion.match(bo, { min: 10, max: 10 })).toBe(false);
});

test('range with no bounds is inactive', () => {
	const criterion = balanceCriterion;

	expect(criterion.active({})).toBe(false);
});

test('range encodes an open side as blank and decodes an invalid range to undefined', () => {
	const criterion = balanceCriterion;

	expect(criterion.encode?.({ max: 5 })).toEqual(['..5']);
	expect(criterion.decode?.(['x..'])).toBeUndefined();
});

test('custom criterion uses its own active rule when given one', () => {
	const criterion = customCriterion<Item, string>({
		label: 'Name prefix',
		defaultValue: '',
		match: (i, value) => i.name.startsWith(value),
		active: (value) => value.length > 1
	});

	expect(criterion.active('A')).toBe(false);
	expect(criterion.active('An')).toBe(true);
});

test('custom criterion is active when its value differs from the default', () => {
	const criterion = customCriterion<Item, number>({
		label: 'Minimum',
		defaultValue: 0,
		match: (i, value) => i.balance >= value
	});

	expect(criterion.active(0)).toBe(false);
	expect(criterion.active(5)).toBe(true);
});

test('custom criterion encode and decode round trip a value', () => {
	const criterion = customCriterion<Item, string[]>({
		label: 'Cities',
		defaultValue: [],
		match: (i, value) => value.includes(i.city),
		encode: (value) => [value.join(',')],
		decode: (values) => (values.length === 0 ? undefined : values[0].split(','))
	});
	const value = ['Malmö', 'Lund'];

	expect(criterion.decode?.(criterion.encode?.(value) ?? [])).toEqual(value);
});

test('matchesCriteria needs every active criterion to match', () => {
	const definitions: CriterionDefinitions<Item> = {
		city: cityCriterion,
		balance: balanceCriterion
	};

	expect(matchesCriteria(cy, definitions, { city: 'Malmö', balance: { min: 15 } })).toBe(false);
	expect(matchesCriteria(anna, definitions, { city: 'Malmö', balance: { min: 15 } })).toBe(false);
	expect(matchesCriteria(bo, definitions, { city: 'Malmö', balance: { min: 1 } })).toBe(false);
	expect(matchesCriteria(anna, definitions, { city: 'Malmö', balance: { min: 5 } })).toBe(true);
});

test('activeCriteria lists id, kind, label and value of active criteria in definition order', () => {
	const definitions: CriterionDefinitions<Item> = {
		balance: balanceCriterion,
		name: searchCriterion<Item>({ label: 'Name', value: (i) => i.name }),
		city: cityCriterion
	};

	expect(activeCriteria(definitions, { name: 'an', balance: { min: 1 }, city: null })).toEqual([
		{ id: 'balance', kind: 'range', label: 'Balance', value: { min: 1 } },
		{ id: 'name', kind: 'search', label: 'Name', value: 'an' }
	]);
});

test('custom criterion compares object values by content for its default active rule', () => {
	const criterion = customCriterion<Item, { city: string }>({
		label: 'Owner',
		defaultValue: { city: '' },
		match: (i, value) => i.owner?.city === value.city
	});

	expect(criterion.active({ city: '' })).toBe(false);
	expect(criterion.active({ city: 'Lund' })).toBe(true);
});

test('a non-finite range side is open: inactive and matching every item', () => {
	const criterion = balanceCriterion;

	expect(criterion.active({ min: NaN })).toBe(false);
	expect(criterion.active({ max: Infinity })).toBe(false);
	expect(criterion.match(bo, { min: NaN })).toBe(true);
	expect(criterion.encode?.({ min: NaN, max: 5 })).toEqual(['..5']);
});

test('custom criterion treats an object with the same members in another key order as the default', () => {
	const criterion = customCriterion<Item, { from: string; to: string }>({
		label: 'Span',
		defaultValue: { from: '', to: '' },
		match: () => true
	});

	expect(criterion.active({ to: '', from: '' })).toBe(false);
	expect(criterion.active({ to: 'x', from: '' })).toBe(true);
});

test('a custom criterion treats an own undefined member as the default, not an inherited one', () => {
	const criterion = customCriterion<Item, { [key: string]: string | undefined }>({
		label: 'Extra',
		defaultValue: {},
		match: () => true
	});

	expect(criterion.active({ toString: undefined })).toBe(false);
	expect(criterion.active({ toString: 'x' })).toBe(true);
});

test('a null select option throws ambiguous-option', () => {
	const code = errorCodeOf(() =>
		selectCriterion<Item, string | null>({
			label: 'City',
			value: (i) => i.city,
			options: [{ value: null, label: 'None' }]
		})
	);

	expect(code).toBe('ambiguous-option');
});
