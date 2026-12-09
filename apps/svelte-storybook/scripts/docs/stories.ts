import { execFile } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { createIndexer } from '@storybook/svelte/internal/svelte-csf/indexer';
import { sanitize } from 'storybook/internal/csf';
import { parse } from 'svelte/compiler';
import ts from 'typescript';

// Everything about the story files: finding them, what they import from the package, and
// Storybook's own Markdown for each one.

export type StoryFile = {
	title: string;
	id: string;
	/** Page path inside docs/, such as `attachments/Tooltip.md`. */
	page: string;
	imports: StoryImports;
};
export type StoryImports = { values: ImportedName[]; types: ImportedName[] };
export type ImportedName = { specifier: string; name: string };

const PACKAGE = '@tosic/uikit-svelte';
const run = promisify(execFile);

/** The names a story file imports from the package, split into value and type imports. */
export function parseStoryImports(source: string): StoryImports {
	const ast = parse(source, { modern: true });
	const imports: StoryImports = { values: [], types: [] };

	for (const script of [ast.module, ast.instance]) {
		if (!script) continue;

		const { start, end } = script.content as unknown as { start: number; end: number };
		const text = source.slice(start, end);
		const file = ts.createSourceFile('story.ts', text, ts.ScriptTarget.ES2022, false);

		for (const statement of file.statements) {
			if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
				continue;
			}
			const specifier = statement.moduleSpecifier.text;
			const clause = statement.importClause;

			if (specifier !== PACKAGE && !specifier.startsWith(`${PACKAGE}/`)) continue;
			if (!clause?.namedBindings || !ts.isNamedImports(clause.namedBindings)) continue;

			for (const element of clause.namedBindings.elements) {
				const name = (element.propertyName ?? element.name).text;
				const typeOnly = clause.isTypeOnly || element.isTypeOnly;

				(typeOnly ? imports.types : imports.values).push({ specifier, name });
			}
		}
	}

	return imports;
}

/** Every `*.stories.svelte` file under `root`, with its title, Storybook id and doc page. */
export async function listStories(root: string): Promise<StoryFile[]> {
	const indexer = createIndexer();
	const paths = (await readdir(root, { recursive: true }))
		.filter((path) => path.endsWith('.stories.svelte'))
		.sort();

	return Promise.all(
		paths.map(async (path) => {
			const file = join(root, path);
			const [entry] = await indexer.createIndex(file, {
				makeTitle: (title?: string) => title ?? path
			});
			const title = entry.title ?? path;
			const segments = title.split('/');
			const section = segments[0].toLowerCase();

			return {
				title,
				id: sanitize(title),
				page: `${section}/${segments[segments.length - 1]}.md`,
				imports: parseStoryImports(await readFile(file, 'utf8'))
			};
		})
	);
}

/** Storybook's Markdown for one entry, without its id lines, Examples-named, svelte-tagged. */
export function cleanStorybookPage(markdown: string): string {
	let fenced = false;
	const lines: string[] = [];

	for (const line of markdown.split('\n')) {
		if (fenced) {
			fenced = line.trim() !== '```';
			lines.push(line);
			continue;
		}
		if (/^ID: /.test(line) || /^Story ID: /.test(line)) continue;
		if (/^# /.test(line) && lines.every((previous) => previous.trim() === '')) continue;
		if (line.trim().startsWith('```')) {
			fenced = true;
			lines.push(line.trim() === '```' ? '```svelte' : line);
			continue;
		}
		lines.push(line === '## Stories' ? '## Examples' : line);
	}

	return lines
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

/** Runs the Storybook CLI for one entry id; no dev server is needed. */
export async function storybookPage(appRoot: string, id: string): Promise<string> {
	const { stdout } = await run('pnpm', ['exec', 'storybook', 'tools', 'docs', 'show', '--id', id], {
		cwd: appRoot,
		env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: '1' },
		maxBuffer: 16 * 1024 * 1024
	});

	return cleanStorybookPage(stdout);
}
