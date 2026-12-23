import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, expect, test } from 'vitest';

const run = promisify(execFile);
const root = join(import.meta.dirname, '..');
let outDir: string;

async function readJson<T>(file: string): Promise<T> {
	return JSON.parse(await readFile(file, 'utf8')) as T;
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
	const expected = Object.keys(manifest.exports).map((subpath) => {
		const name = subpath.replace('./', '');

		return `${name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase())}.stories.ts`;
	});

	expect(expected).not.toHaveLength(0);
	expect(await readdir(join(root, 'stories/components'))).toEqual(expect.arrayContaining(expected));
});

// The framework skips a story it cannot render at build time and only warns, or says nothing.
test('storybook build renders every story', async () => {
	const { entries } = await readJson<{ entries: Record<string, { type: string }> }>(
		join(outDir, 'index.json')
	);
	const rendered = await readJson<Record<string, string>>(
		join(outDir, 'astro-prerendered-stories.json')
	);
	const stories = Object.keys(entries).filter((id) => entries[id].type === 'story');

	expect(stories).not.toHaveLength(0);
	expect(Object.keys(rendered).sort()).toEqual(stories.sort());
});
