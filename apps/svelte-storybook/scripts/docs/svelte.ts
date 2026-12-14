import { dirname, resolve } from 'node:path';
import ts from 'typescript';

// Svelte components in the API model. The checker has no Svelte plugin, so a component export is
// recognised by the `.svelte` module it is re-exported from, and its description is read from the
// file's `@component` comment.

/** The `.svelte` file an export is re-exported from, following the re-export chain. */
export function svelteSource(symbol: ts.Symbol, checker: ts.TypeChecker): string | undefined {
	const seen = new Set<ts.Symbol>();

	for (
		let current = symbol;
		current.flags & ts.SymbolFlags.Alias && !seen.has(current);
		current = checker.getImmediateAliasedSymbol(current) ?? current
	) {
		seen.add(current);

		let node: ts.Node | undefined = current.declarations?.[0];
		while (node && !ts.isExportDeclaration(node) && !ts.isImportDeclaration(node)) {
			node = node.parent;
		}
		const specifier = node?.moduleSpecifier;

		if (specifier && ts.isStringLiteral(specifier) && specifier.text.endsWith('.svelte')) {
			return resolve(dirname(node!.getSourceFile().fileName), specifier.text);
		}
	}

	return undefined;
}

function exampleLabel(_line: string, title: string): string {
	return title.trim() === '' ? '**Example**\n' : `**Example: ${title.trim()}**\n`;
}

/**
 * The text of a component's `@component` comment, without the tag and its indentation. An
 * `@example` line becomes an **Example** label, as on function pages; a title after the tag
 * becomes part of the label.
 */
export function componentComment(source: string): string {
	const body = /<!--\s*@component\b([\s\S]*?)-->/.exec(source)?.[1];
	if (!body) return '';

	const lines = body.replace(/^[^\S\n]*\n/, '').split('\n');
	const indents = lines
		.filter((line) => line.trim() !== '')
		.map((line) => /^\s*/.exec(line)![0].length);
	const indent = Math.min(...indents);

	return lines
		.map((line) => line.slice(indent))
		.map((line) => line.replace(/^\s*@example\b[^\S\n]*(.*)$/, exampleLabel))
		.join('\n')
		.trim();
}
