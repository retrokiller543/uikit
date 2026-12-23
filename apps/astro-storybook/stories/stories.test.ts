import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { pascalCase } from '@uikit-apps/storybook-themes/names';
import { chromium, type Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';

const run = promisify(execFile);
const root = join(import.meta.dirname, '..');
let outDir: string;

async function readJson<T>(file: string): Promise<T> {
	return JSON.parse(await readFile(file, 'utf8')) as T;
}

/** An entry of the built Storybook's `index.json`. */
type Entry = { id: string; type: 'story' | 'docs'; title: string };

async function readEntries(): Promise<Entry[]> {
	const { entries } = await readJson<{ entries: Record<string, Entry> }>(
		join(outDir, 'index.json')
	);

	return Object.values(entries);
}

/** The ids of the stories a built Docs page shows, one for each time it shows one. */
async function storiesShown(page: Page, docsId: string, atLeast: number): Promise<string[]> {
	const anchors = '#storybook-docs [id^="story--"]:not([id$="-inner"])';

	await page.goto(`http://storybook.test/iframe.html?id=${docsId}&viewMode=docs`);
	await page.waitForFunction(
		([selector, count]) => document.querySelectorAll(selector).length >= count,
		[anchors, atLeast] as const
	);

	return page
		.locator(anchors)
		.evaluateAll((elements) =>
			elements.map((element) => element.id.replace(/^story--|--primary$/g, ''))
		);
}

beforeAll(async () => {
	outDir = await mkdtemp(join(tmpdir(), 'astro-storybook-'));
	await run('pnpm', ['exec', 'storybook', 'build', '-o', outDir, '--quiet'], {
		cwd: root,
		timeout: 110_000
	});
}, 120_000);

afterAll(() => rm(outDir, { recursive: true, force: true }));

test('every component subpath has a stories file', async () => {
	const manifest = await readJson<{ exports: Record<string, string> }>(
		join(root, '../../packages/astro/package.json')
	);
	const expected = Object.keys(manifest.exports).map(
		(subpath) => `${pascalCase(subpath.replace('./', ''))}.stories.ts`
	);

	expect(expected).not.toHaveLength(0);
	expect(await readdir(join(root, 'stories/components'))).toEqual(expect.arrayContaining(expected));
});

// The framework skips a story it cannot render at build time and only warns, or says nothing.
test('storybook build renders every story', async () => {
	const entries = await readEntries();
	const rendered = await readJson<Record<string, string>>(
		join(outDir, 'astro-prerendered-stories.json')
	);
	const stories = entries.filter(({ type }) => type === 'story').map(({ id }) => id);

	expect(stories).not.toHaveLength(0);
	expect(Object.keys(rendered).sort()).toEqual(stories.sort());
});

// A second copy of a story repeats its ids, and its radios join the first one's group.
test('a Docs page shows each story once', { timeout: 60_000 }, async () => {
	const entries = await readEntries();
	const pages = entries.filter(({ type }) => type === 'docs');
	const browser = await chromium.launch();

	try {
		const page = await browser.newPage();

		await page.route('http://storybook.test/**', (route) => {
			const file = join(outDir, new URL(route.request().url()).pathname);

			return route.fulfill(existsSync(file) ? { path: file } : { status: 404 });
		});
		expect(pages).not.toHaveLength(0);

		for (const docs of pages) {
			const stories = entries
				.filter(({ type, title }) => type === 'story' && title === docs.title)
				.map(({ id }) => id);

			expect(await storiesShown(page, docs.id, stories.length)).toEqual(stories);
		}
	} finally {
		await browser.close();
	}
});
