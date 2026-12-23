import { beforeAll, expect, inject, test } from 'vitest';
import { buildSite, componentNames, readSite, type Page } from './site.js';
import { styledInSource } from './stylesheets.js';

const names = await componentNames();
let pages: Map<string, Page>;

beforeAll(async () => {
	pages = await readSite(inject('site'));
});

test.each(names)('%s has a page that renders it', (name) => {
	expect(pages.get(name)?.components).toContain(name);
});

test('the index page renders every component', () => {
	expect([...pages.get('')!.components]).toEqual(expect.arrayContaining(names));
});

test('a page has the styles of the components on it and of no others', async () => {
	const styled = [...(await styledInSource())];

	expect(styled).toContain('sample');

	for (const [path, page] of pages) {
		const expected = styled.filter((name) => page.components.has(name));

		expect([...page.styled].sort(), `/${path}`).toEqual(expected.sort());
	}
});

test('a component in the content of another one keeps its styles and script', () => {
	const { html, styled } = pages.get('sample')!;

	expect(html).toMatch(/<span data-ui-badge[^>]*>\s*<span data-ui-sample/);
	expect(styled).toContain('sample');
	expect(html).toContain('data-ready');
});

test('building again gives the same HTML', async () => {
	const again = await buildSite();

	expect(again.size).toBe(pages.size);

	for (const [path, { html }] of again) expect(html, `/${path}`).toBe(pages.get(path)?.html);
}, 120_000);
