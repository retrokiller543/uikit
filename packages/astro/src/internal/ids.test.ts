import { expect, test } from 'vitest';
import Ids from '../test/fixtures/Ids.astro';
import { render } from '../test/render.js';

const island = 'https://example.com/base/_server-islands/Ids?e=1';

async function renderIds(url: string): Promise<string[]> {
	const body = await render(Ids, { request: new Request(url) });

	return [...body.querySelectorAll('[id]')].map((element) => element.id);
}

test('ids are unique in a page and the same each time it is rendered', async () => {
	const ids = await renderIds('https://example.com/');

	expect(ids).toEqual(['ui-field-1', 'ui-field-2', 'ui-list-1']);
	expect(await renderIds('https://example.com/')).toEqual(ids);
});

test('a server island shares no id with its page or with another island', async () => {
	const ids = [
		...(await renderIds('https://example.com/')),
		...(await renderIds(island)),
		...(await renderIds(island))
	];

	expect(ids).toHaveLength(9);
	expect(new Set(ids).size).toBe(9);
});
