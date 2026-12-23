import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { beforeAll, expect, inject, test } from 'vitest';
import { readSite, type Page } from './site.js';

const readme = join(import.meta.dirname, '../../../packages/astro/README.md');
const directory = join(import.meta.dirname, '../src/pages/readme');

const ASTRO_FENCE = /^```astro\n([\s\S]*?)^```$/gm;
const COMPONENT_IMPORT = /from '@tosic\/uikit-astro\/([a-z-]+)'/g;

const fences = [...(await readFile(readme, 'utf8')).matchAll(ASTRO_FENCE)].map(([, code]) => code);
const files = new Map(
	await Promise.all(
		(await readdir(directory)).map(
			async (file) => [file, await readFile(join(directory, file), 'utf8')] as const
		)
	)
);
let pages: Map<string, Page>;

beforeAll(async () => {
	pages = await readSite(inject('site'));
});

test('every astro example of the README is a file in src/pages/readme', () => {
	const sources = [...files.values()];

	expect(fences.filter((fence) => !sources.includes(fence))).toEqual([]);
});

test('every file in src/pages/readme is an example of the README', () => {
	const unused = [...files].filter(([, source]) => !fences.includes(source));

	expect(unused.map(([file]) => file)).toEqual([]);
});

test.each([...files].filter(([file]) => !file.startsWith('_')))(
	'the example page %s renders the components it imports',
	(file, source) => {
		const imported = [...source.matchAll(COMPONENT_IMPORT)].map(([, name]) => name);
		const rendered = [...pages.get(`readme/${file.replace('.astro', '')}`)!.components];

		expect(rendered).toEqual(expect.arrayContaining(imported));
	}
);
