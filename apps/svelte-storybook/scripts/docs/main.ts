import { readFileSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { createApi, type Doc } from './api.ts';
import { findGaps, renderPage, renderReadme, type Location, type ReadmeExport } from './render.ts';
import { documentStory, referencePage } from './reference.ts';
import { appendLocalComponents, examplesOnly, listStories, restoreTypeImports } from './stories.ts';
import { openStorybookTools, storybookPage } from './storybook.ts';

// Writes the Svelte package's API docs into packages/svelte/docs: Storybook's Markdown for each
// stories file plus a TypeScript-checker API section, reference pages for the exports no story
// covers and for the entries in REFERENCE_ENTRIES, and an index.
//
//   node scripts/docs/main.ts            write docs (removes files it no longer produces)
//   node scripts/docs/main.ts --check    exit 1 when docs are stale, write nothing
//   node scripts/docs/main.ts --strict   also exit 1 when a declaration or member has no description

const appRoot = fileURLToPath(new URL('../..', import.meta.url));
const packageRoot = join(appRoot, '../../packages/svelte');
const docsRoot = join(packageRoot, 'docs');
const PACKAGE = '@tosic/uikit-svelte';
const check = process.argv.includes('--check');
const strict = process.argv.includes('--strict');

// Every subpath in the package's exports, the root last: each export belongs to the first entry
// that exports it, so it is documented under its most specific import path.
const manifest = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8')) as {
	exports: Record<string, { svelte: string }>;
};
const api = createApi({
	entries: Object.entries(manifest.exports)
		.sort(([a], [b]) => Number(a === '.') - Number(b === '.'))
		.map(([path, target]) => ({
			specifier: path === '.' ? PACKAGE : `${PACKAGE}/${path.slice(2)}`,
			file: join(packageRoot, target.svelte)
		}))
});
const stories = await listStories(join(appRoot, 'stories'));
const storybook = await openStorybookTools(appRoot);
const markdown: string[] = [];
const failures: unknown[] = [];

try {
	for (const story of stories) markdown.push(await storybookPage(storybook, story.id));
} catch (error) {
	failures.push(error);
}

try {
	await storybook.close();
} catch (error) {
	failures.push(error);
}

if (failures.length === 1) throw failures[0];
if (failures.length > 1) {
	throw new AggregateError(
		failures,
		'Building the Storybook pages failed and closing Storybook failed too'
	);
}

const pages = new Map<string, string>();
const located = new Map<string, Location>();
const documented: Doc[] = [];

/** Import paths of the public exports a page documents, most specific entry first. */
function importPaths(docs: Doc[], fallback: string[] = []): string[] {
	const used = new Set(docs.flatMap((doc) => api.home.get(doc.name)?.specifier ?? []));
	const paths = api.entries.map((entry) => entry.specifier).filter((path) => used.has(path));

	return paths.length > 0 ? paths : fallback;
}

function addPage(page: string, docs: Doc[], content: string) {
	pages.set(page, content);
	documented.push(...docs);

	for (const doc of docs) {
		if (api.home.has(doc.name) && !located.has(doc.name)) {
			located.set(doc.name, { page, heading: doc.heading });
		}
	}
}

stories.forEach((story, index) => {
	const { types } = story.imports;
	const { docs, note } = documentStory({
		api,
		imports: story.imports,
		page: story.page,
		root: PACKAGE
	});
	// A component page's description and props come from the API section; Storybook adds examples.
	const page = appendLocalComponents(restoreTypeImports(markdown[index], types), (specifier) =>
		readFileSync(join(dirname(story.file), specifier), 'utf8')
	);
	const storybook = docs.some((doc) => doc.kind === 'component') ? examplesOnly(page) : page;

	addPage(
		story.page,
		docs,
		renderPage({
			title: story.title.split('/').pop()!,
			imports: importPaths(docs, [
				...new Set([...story.imports.values, ...types].map((item) => item.specifier))
			]),
			docs,
			storybook,
			note
		})
	);
});

for (const entry of api.entries) {
	const names = [...entry.exports.keys()].filter(
		(name) => api.home.get(name) === entry && !located.has(name) && api.kind(name)
	);
	if (names.length === 0) continue;

	const docs = api.document({
		values: names.filter((name) => api.kind(name) !== 'type'),
		types: names.filter((name) => api.kind(name) === 'type')
	});

	addPage(
		referencePage(entry.specifier, PACKAGE),
		docs,
		renderPage({
			title: `Reference: ${entry.specifier}`,
			imports: [entry.specifier],
			docs
		})
	);
}

const exports: ReadmeExport[] = [...api.home].map(([name, entry]) => {
	const at = located.get(name);
	if (!at) throw new Error(`Export ${name} is not documented on any page`);

	return { name, kind: api.kind(name) ?? 'type', from: entry.specifier, at };
});

pages.set(
	'README.md',
	renderReadme(
		[PACKAGE, ...api.entries.map((entry) => entry.specifier).filter((path) => path !== PACKAGE)],
		exports
	)
);

const output = new Map<string, string>();

for (const [page, content] of pages) {
	const path = join(docsRoot, page);
	output.set(page, await format(content, { ...(await resolveConfig(path)), filepath: path }));
}

const existing = new Map<string, string>();

for (const file of await readdir(docsRoot, { recursive: true, withFileTypes: true }).catch(
	() => []
)) {
	if (!file.isFile()) continue;

	const path = join(file.parentPath, file.name);
	existing.set(relative(docsRoot, path), await readFile(path, 'utf8'));
}

const gaps = [...new Set(findGaps(documented))];
let failed = false;

if (check) {
	const problems = [
		...[...output].flatMap(([page, content]) =>
			!existing.has(page)
				? [`missing: ${page}`]
				: existing.get(page) !== content
					? [`stale: ${page}`]
					: []
		),
		...[...existing.keys()].filter((page) => !output.has(page)).map((page) => `extra: ${page}`)
	];

	if (problems.length > 0) {
		console.error(
			`packages/svelte/docs is out of date, run \`just docs\`:\n${problems.join('\n')}`
		);
		failed = true;
	}
} else {
	await rm(docsRoot, { recursive: true, force: true });

	for (const [page, content] of output) {
		await mkdir(dirname(join(docsRoot, page)), { recursive: true });
		await writeFile(join(docsRoot, page), content);
	}
	console.log(`Wrote ${output.size} files to packages/svelte/docs`);
}

if (gaps.length > 0 && (!check || strict)) {
	console.error(`${gaps.length} documented declarations or members have no description:`);
	console.error(gaps.map((gap) => `  ${gap}`).join('\n'));
	if (strict) failed = true;
}

if (failed) process.exit(1);
