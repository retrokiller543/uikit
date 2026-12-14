import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import { errorCodeOf } from '../../test/collection-fixtures.svelte.js';
import FilterBarTestHost from './FilterBarTestHost.svelte';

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

	expect(errorCodeOf(() => render(FilterBarTestHost, { props }).body)).toBe('unknown-criterion');
});
