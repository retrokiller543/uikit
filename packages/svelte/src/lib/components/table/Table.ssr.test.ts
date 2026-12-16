import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import TableTestHost from './TableTestHost.svelte';

test('the server renders the native structure, the sort buttons and no aria-sort', () => {
	const { body } = render(TableTestHost, { props: { custom: true } });

	expect(body).toMatch(/<table[^>]*data-ui-table[^>]*data-status="ready"/);
	expect(body).toMatch(/<caption>.*Accounts.*<\/caption>.*<thead>/);
	expect(body).toContain('<th scope="col" data-ui-table-header');
	expect(body).toContain('<button type="button" data-ui-table-sort');
	expect(body).toMatch(/<th data-ui-table-cell[^>]*scope="row"/);
	expect(body).toContain('data-key="1"');
	expect(body).toContain('<tbody>');
	expect(body).not.toContain('aria-sort');
	expect(body).not.toContain('aria-busy');
	expect(body).not.toContain('aria-rowcount');
	expect(body).not.toMatch(/<table[^>]*>\s*<tr/);
});

test('the server renders the full-width empty row', () => {
	const { body } = render(TableTestHost, { props: { items: [] } });

	expect(body).toMatch(/<tr data-ui-table-empty[^>]*><td colspan="3">.*No results/);
});
