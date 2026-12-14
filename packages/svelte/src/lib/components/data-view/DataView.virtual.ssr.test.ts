import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import { manyAccounts } from '../../test/collection-fixtures.svelte.js';
import { isFree, smallVirtualizer, span } from '../../test/virtual-fixtures.js';
import DataViewVirtualHost from './DataViewVirtualHost.svelte';

const items = manyAccounts(60);
const initialRect = { width: 300, height: 100 };

function renderedIds(body: string): number[] {
	return [...body.matchAll(/data-key="(\d+)"/g)].map(([, id]) => Number(id));
}

test('the server renders every item without an initial rect', () => {
	const virtualizer = smallVirtualizer();
	const { body } = render(DataViewVirtualHost, { props: { items, virtualizer } });

	expect(renderedIds(body)).toEqual(span(0, 59));
	expect(body).not.toContain('data-virtual');
	expect(body).not.toContain('data-ui-data-view-spacer');
	expect(isFree(virtualizer)).toBe(true);
});

test.each(['list', 'grid'] as const)(
	'the server renders the first range of a %s with an initial rect, on every request',
	(layout) => {
		const virtualizer = smallVirtualizer({ initialRect });
		const props = { items, virtualizer, layout };
		const bodies = [1, 2].map(() => render(DataViewVirtualHost, { props }).body);

		expect(bodies.map(renderedIds)).toEqual([span(0, 4), span(0, 4)]);
		expect(bodies[0]).toMatch(/<div[^>]*role="list"[^>]*data-virtual/);
		expect(bodies[0]).toMatch(/data-position="after"[^>]*height: ?1100px/);
		expect(bodies[0]).toContain('aria-setsize="60"');
		expect(isFree(virtualizer)).toBe(true);
	}
);

test.each([
	['at the threshold', { items: items.slice(0, 50) }],
	['of a reorderable view', { items, reorderable: true }]
])('the server renders every item %s', (_, props) => {
	const virtualizer = smallVirtualizer({ initialRect });
	const { body } = render(DataViewVirtualHost, { props: { ...props, virtualizer } });

	expect(renderedIds(body)).toHaveLength(props.items.length);
	expect(body).not.toContain('data-virtual');
});
