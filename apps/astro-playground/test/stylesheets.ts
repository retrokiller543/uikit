import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { contracts } from '@tosic/uikit-contract/testing';

const root = join(import.meta.dirname, '..');
const sources = [join(root, '../../packages/astro/src/components'), join(root, 'src/components')];

const CSS_IMPORT = /^\s*import\s+['"]([^'"]+\.css)['"]/gm;
const CSS_MARKER = /\[(data-ui-[a-z-]+)/g;

/** Every contract's markers, and those of the playground's own `Sample`. */
const markersByComponent = new Map([
	...Object.entries(contracts).map(
		([name, { root, parts }]) => [name, [root, ...Object.values(parts)]] as const
	),
	['sample', ['data-ui-sample']] as const
]);

/** The components that have one of `attributes` as their root or a part, as contract names. */
export function owners(attributes: Iterable<string>): Set<string> {
	const present = new Set(attributes);
	const owning = [...markersByComponent].filter(([, markers]) =>
		markers.some((marker) => present.has(marker))
	);

	return new Set(owning.map(([name]) => name));
}

/** The components `css` has rules for. */
export function styledBy(css: string): Set<string> {
	return owners([...css.matchAll(CSS_MARKER)].map((match) => match[1]));
}

/**
 * The components that should have styles on a page using them: those the stylesheets are for that
 * the `.astro` sources import, next to the component or from a package such as core.
 */
export async function styledInSource(): Promise<Set<string>> {
	const css = await Promise.all(sources.map(importedCss));

	return styledBy(css.join('\n'));
}

async function importedCss(directory: string): Promise<string> {
	const files = await readdir(directory, { recursive: true });
	const components = files.filter((file) => file.endsWith('.astro'));
	const css = await Promise.all(components.map((file) => cssImportedBy(join(directory, file))));

	return css.join('\n');
}

async function cssImportedBy(file: string): Promise<string> {
	const source = await readFile(file, 'utf8');
	const { resolve } = createRequire(file);
	const css = [...source.matchAll(CSS_IMPORT)].map(([, path]) =>
		readFile(path.startsWith('.') ? join(dirname(file), path) : resolve(path), 'utf8')
	);

	return (await Promise.all(css)).join('\n');
}
