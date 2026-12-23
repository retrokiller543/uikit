import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { Window } from 'happy-dom';
import { owners, styledBy } from './stylesheets.js';

const run = promisify(execFile);
const root = join(import.meta.dirname, '..');

/** A built page. */
export type Page = {
	/** The HTML file as built. */
	html: string;
	/** Components with an element on the page, as contract names. */
	components: Set<string>;
	/** Components the page's CSS has rules for, as contract names. */
	styled: Set<string>;
};

/** The component subpaths `@tosic/uikit-astro` exports, such as `badge`. */
export async function componentNames(): Promise<string[]> {
	const file = join(root, '../../packages/astro/package.json');
	const manifest: { exports: Record<string, string> } = JSON.parse(await readFile(file, 'utf8'));

	return Object.keys(manifest.exports).map((subpath) => subpath.replace('./', ''));
}

/** Builds the playground with `astro build` into `outDir`. */
export async function buildInto(outDir: string): Promise<void> {
	await run('pnpm', ['exec', 'astro', 'build', '--outDir', outDir], { cwd: root });
}

/** Builds the playground with `astro build` and reads its pages, keyed by path: `''`, `badge`. */
export async function buildSite(): Promise<Map<string, Page>> {
	const outDir = await mkdtemp(join(tmpdir(), 'astro-playground-'));

	try {
		await buildInto(outDir);

		return await readSite(outDir);
	} finally {
		await rm(outDir, { recursive: true, force: true });
	}
}

/** Reads the pages of a built playground, keyed like those of {@link buildSite}. */
export async function readSite(outDir: string): Promise<Map<string, Page>> {
	const files = await readdir(outDir, { recursive: true });
	const pages = files.filter((file) => file.endsWith('index.html'));

	return new Map(
		await Promise.all(
			pages.map(
				async (file) => [file.replace(/\/?index\.html$/, ''), await readPage(outDir, file)] as const
			)
		)
	);
}

async function readPage(outDir: string, file: string): Promise<Page> {
	const html = await readFile(join(outDir, file), 'utf8');
	const { document } = new Window();

	document.write(html);

	const inline = [...document.querySelectorAll('style')].map((style) => style.textContent);
	const linked = [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) =>
		readFile(join(outDir, link.getAttribute('href')!), 'utf8')
	);
	const css = [...inline, ...(await Promise.all(linked))].join('\n');
	const markers = [...document.querySelectorAll('*')].flatMap((element) =>
		element.getAttributeNames()
	);

	return {
		html,
		components: owners(markers),
		styled: styledBy(css)
	};
}
