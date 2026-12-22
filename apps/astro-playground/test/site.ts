import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { contracts } from '@tosic/uikit-contract/testing';
import { Window } from 'happy-dom';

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

/** Builds the playground with `astro build` and reads its pages, keyed by path: `''`, `badge`. */
export async function buildSite(): Promise<Map<string, Page>> {
	const outDir = await mkdtemp(join(tmpdir(), 'astro-playground-'));

	try {
		await run('pnpm', ['exec', 'astro', 'build', '--outDir', outDir], { cwd: root });

		const files = await readdir(outDir, { recursive: true });
		const pages = files.filter((file) => file.endsWith('index.html'));

		return new Map(
			await Promise.all(
				pages.map(
					async (file) =>
						[file.replace(/\/?index\.html$/, ''), await readPage(outDir, file)] as const
				)
			)
		);
	} finally {
		await rm(outDir, { recursive: true, force: true });
	}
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
		styled: owners([...css.matchAll(/\[(data-ui-[a-z-]+)/g)].map((match) => match[1]))
	};
}

/** The components whose contract declares one of `attributes` as its root or a part. */
function owners(attributes: string[]): Set<string> {
	const present = new Set(attributes);
	const owning = Object.entries(contracts).filter(([, { root, parts }]) =>
		[root, ...Object.values(parts)].some((marker) => present.has(marker))
	);

	return new Set(owning.map(([name]) => name));
}
