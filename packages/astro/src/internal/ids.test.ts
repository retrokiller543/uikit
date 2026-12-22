import { beforeEach, expect, test, vi } from 'vitest';
import Ids from '../test/fixtures/Ids.astro';
import { render } from '../test/render.js';

const config = vi.hoisted(() => ({ base: '/', serverIslandRoutePrefix: '/_server-islands/' }));

vi.mock('astro:config/client', () => ({
	get base() {
		return config.base;
	},
	get serverIslandRoutePrefix() {
		return config.serverIslandRoutePrefix;
	}
}));

const counted = ['ui-field-1', 'ui-field-2', 'ui-list-1'];

async function renderIds(path: string): Promise<string[]> {
	const body = await render(Ids, { request: new Request(`https://example.com${path}`) });

	return [...body.querySelectorAll('[id]')].map((element) => element.id);
}

beforeEach(() => {
	Object.assign(config, { base: '/', serverIslandRoutePrefix: '/_server-islands/' });
});

test('ids are unique in a page and the same each time it is rendered', async () => {
	expect(await renderIds('/')).toEqual(counted);
	expect(await renderIds('/')).toEqual(counted);
});

test('a server island shares no id with its page or with another island', async () => {
	const island = '/_server-islands/Ids?e=1';
	const ids = [
		...(await renderIds('/')),
		...(await renderIds(island)),
		...(await renderIds(island))
	];

	expect(ids).toHaveLength(9);
	expect(new Set(ids).size).toBe(9);
});

test.each(['/shop', '/shop/'])('recognises an island under the base %s', async (base) => {
	Object.assign(config, { base, serverIslandRoutePrefix: '/islands/' });

	expect(await renderIds('/shop/islands/Ids?e=1')).not.toEqual(counted);
	expect(await renderIds('/islands/Ids?e=1')).not.toEqual(counted);
});

test('a page with the island prefix further down its path is not an island', async () => {
	Object.assign(config, { base: '/shop', serverIslandRoutePrefix: '/islands/' });

	expect(await renderIds('/travel/islands/crete')).toEqual(counted);
	expect(await renderIds('/shop/travel/islands/crete')).toEqual(counted);
});
