import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import DataViewTestHost from './DataViewTestHost.svelte';

test('the server renders the list, its items, the toggle and the placeholder template', () => {
	const { body } = render(DataViewTestHost, {
		props: { toggle: true, layout: 'grid', withPlaceholder: true }
	});

	expect(body).toMatch(/<div[^>]*data-ui-data-view[^>]*data-layout="grid"[^>]*data-status="ready"/);
	expect(body).toMatch(/<div[^>]*data-ui-data-view-toggle[^>]*><div[^>]*role="group"/);
	expect(body).toMatch(/<div[^>]*role="list"[^>]*data-ui-data-view-list/);
	expect(body).toMatch(/<template data-ui-skeleton-template[^>]*>/);
	expect(body).toContain('role="listitem"');
	expect(body).toContain('aria-posinset="1"');
	expect(body).toContain('aria-setsize="3"');
	expect(body).toContain('data-key="1"');
	expect(body).not.toContain('aria-busy');
	expect(body).not.toContain('data-ui-data-view-empty');
});

test('the server renders the empty item inside the list', () => {
	const { body } = render(DataViewTestHost, { props: { items: [] } });

	expect(body).toMatch(/role="listitem" data-ui-data-view-empty[^>]*>.*No results/);
	expect(body).not.toContain('data-ui-data-view-toggle');
});

test('the server renders the reorder handle of every item and runs no sortable', () => {
	const { body } = render(DataViewTestHost, { props: { reorderable: true } });

	expect(body).toMatch(/<div[^>]*data-ui-data-view[^>]*data-reorderable/);
	expect(body.match(/<button[^>]*type="button"[^>]*data-ui-data-view-handle/g)).toHaveLength(3);
	expect(body).toContain('aria-label="Reorder 2"');
	expect(body).not.toContain('aria-disabled');
	expect(body).not.toContain('data-ui-sortable');
});

test('the server renders no handle without reorderable', () => {
	const { body } = render(DataViewTestHost, { props: {} });

	expect(body).not.toContain('data-ui-data-view-handle');
	expect(body).not.toContain('data-reorderable');
});
