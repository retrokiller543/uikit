import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createIndexer } from '@storybook/svelte/internal/svelte-csf/indexer';
import { describe, expect, test } from 'vitest';

// Storybook only reports a story file it can't index when the whole app is built; indexing each
// file here catches that in `just test`.
const storiesRoot = fileURLToPath(new URL('.', import.meta.url));
const indexer = createIndexer();
const manifest = JSON.parse(
	await readFile(new URL('../../../packages/svelte/package.json', import.meta.url), 'utf8')
) as { exports: Record<string, { svelte: string }> };

const stories = (await readdir(storiesRoot, { recursive: true }))
	.filter((path) => path.endsWith('.stories.svelte'))
	.sort();

async function index(path: string) {
	return indexer.createIndex(join(storiesRoot, path), {
		makeTitle: (title?: string) => title ?? path
	});
}

describe('stories', () => {
	test('cover every public attachment', () => {
		expect(stories).toEqual(
			expect.arrayContaining(
				[
					'Autofocus',
					'Draggable',
					'ErrorNavigator',
					'FocusWithin',
					'HoverIntent',
					'ObserveIntersection',
					'ObserveResize',
					'OrderController',
					'Shortcut',
					'Skeleton',
					'Sortable',
					'Tooltip'
				].map((name) => `attachments/${name}.stories.svelte`)
			)
		);
	});

	test('cover every component subpath', () => {
		const pascal = (kebab: string) =>
			kebab.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
		const components = Object.values(manifest.exports).flatMap(
			({ svelte }) => /\/components\/([^/]+)\/index\.ts$/.exec(svelte)?.[1] ?? []
		);

		expect(components).not.toHaveLength(0);
		expect(stories).toEqual(
			expect.arrayContaining(components.map((dir) => `components/${pascal(dir)}.stories.svelte`))
		);
	});

	test.each(stories)('index %s with at least one story', async (path) => {
		expect(indexer.test.test(path)).toBe(true);

		const entries = await index(path);

		expect(entries).not.toHaveLength(0);
	});

	test('give every story file its own title', async () => {
		const titles = await Promise.all(stories.map(async (path) => (await index(path))[0].title));

		expect(new Set(titles).size).toBe(titles.length);
	});
});
