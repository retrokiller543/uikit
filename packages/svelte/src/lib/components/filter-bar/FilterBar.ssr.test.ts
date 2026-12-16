import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import { customCriterion } from '@tosic/uikit-core/collection';
import { createCollection } from '../../collection/collection.svelte.js';
import { localSource } from '../../collection/sources.js';
import type { Account } from '../../test/collection-fixtures.svelte.js';
import FilterBar from './FilterBar.svelte';
import FilterBarTestHost from './FilterBarTestHost.svelte';

/** A collection whose only criterion has no options, so a bar needs a snippet to show it. */
const floorCollection = () =>
	createCollection({
		key: (row: { id: number }) => row.id,
		source: localSource(() => []),
		criteria: { floor: customCriterion({ label: 'Floor', defaultValue: 0, match: () => true }) }
	});

test('the server renders the named search, the controls and the mounted summary', () => {
	const { body } = render(FilterBarTestHost, { props: {} });

	expect(body).toMatch(/<search[^>]*aria-label="Accounts"[^>]*data-ui-filter-bar/);
	expect(body).toMatch(/type="search"/);
	expect(body).toMatch(/data-ui-filter-bar-toggle/);
	expect(body).toMatch(/data-ui-filter-bar-trigger[^>]*>\s*City: Any/);
	expect(body).toMatch(/aria-label="Sort by"/);
	expect(body).toMatch(/role="status"[^>]*data-ui-filter-bar-summary[^>]*>3 results/);
	expect(body).not.toContain('data-ui-filter-bar-reset');
});

test('the server renders Reset for an active criterion that the bar does not show', () => {
	const { body } = render(FilterBarTestHost, {
		props: { criteria: ['q'], initialActive: true }
	});

	expect(body).toContain('data-ui-filter-bar-reset');
	expect(body).not.toContain('data-ui-filter-bar-trigger');
});

test.each(['nope', 'toString'])('an unknown criterion id %s throws unknown-criterion', (id) => {
	const props = { criteria: [id] } as never;

	expect(() => render(FilterBarTestHost, { props }).body).toThrow(
		expect.objectContaining({ code: 'unknown-criterion' })
	);
});

test('the server renders an empty, mounted summary for a collection that has not loaded', () => {
	const collection = createCollection({
		key: (account: Account) => account.id,
		source: async () => ({ items: [], total: 0 })
	});
	const { body } = render(FilterBar, { props: { collection, 'aria-label': 'Accounts' } });

	expect(body).toMatch(/role="status"[^>]*data-ui-filter-bar-summary[^>]*>(<!--.*?-->)*<\/span>/);
});

test.each([
	['shown by default', undefined],
	['listed in criteria', ['floor'] as const]
])('a custom criterion without options or snippet, %s, throws', (_case, criteria) => {
	const props = { collection: floorCollection(), criteria, 'aria-label': 'Rows' };

	expect(() => render(FilterBar, { props }).body).toThrow(
		expect.objectContaining({ code: 'missing-criterion-snippet' })
	);
});

test('a custom criterion without options that the bar does not show needs no snippet', () => {
	const { body } = render(FilterBar, {
		props: { collection: floorCollection(), criteria: [], 'aria-label': 'Rows' }
	});

	expect(body).not.toContain('data-ui-filter-bar-criterion');
});
