import { beforeAll, expect, test } from 'vitest';
import { buildSite, componentNames, type Page } from './site.js';

const names = await componentNames();
let pages: Map<string, Page>;

beforeAll(async () => {
	pages = await buildSite();
});

test.each(names)('%s has a page that renders it', (name) => {
	expect(pages.get(name)?.components).toContain(name);
});

test('the index page renders every component', () => {
	expect([...pages.get('')!.components]).toEqual(expect.arrayContaining(names));
});

test('a page has the styles of the components on it and of no others', () => {
	const styled = [...pages.get('')!.styled];

	for (const [path, page] of pages) {
		const expected = styled.filter((name) => page.components.has(name));

		expect([...page.styled].sort(), `/${path}`).toEqual(expected.sort());
	}
});

test('building again gives the same HTML', async () => {
	const again = await buildSite();

	expect(again.size).toBe(pages.size);

	for (const [path, { html }] of again) expect(html, `/${path}`).toBe(pages.get(path)?.html);
}, 120_000);
