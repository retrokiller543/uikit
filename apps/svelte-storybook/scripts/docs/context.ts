import ts from 'typescript';
import type { Tag } from './model.ts';

// Checker helpers shared by the documentation passes.

export const FORMAT = ts.TypeFormatFlags.NoTruncation;
export const flatten = (text: string) => text.replace(/\s+/g, ' ').trim();

export type TypeDeclaration =
	ts.InterfaceDeclaration | ts.TypeAliasDeclaration | ts.EnumDeclaration | ts.ClassDeclaration;

const tagText = (tag: ts.JSDocTagInfo) =>
	(tag.text ?? [])
		.filter((part) => part.kind !== 'parameterName')
		.map((part) => part.text)
		.join('')
		.trim();

export function createContext(program: ts.Program, isOwn: (fileName: string) => boolean) {
	const checker = program.getTypeChecker();
	const own = (node: ts.Node) => isOwn(node.getSourceFile().fileName);

	return {
		checker,
		own,
		resolve: (symbol: ts.Symbol) =>
			symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
		typeDeclaration: (symbol: ts.Symbol): TypeDeclaration | undefined =>
			symbol.declarations?.find(
				(node): node is TypeDeclaration =>
					(ts.isInterfaceDeclaration(node) ||
						ts.isTypeAliasDeclaration(node) ||
						ts.isEnumDeclaration(node) ||
						ts.isClassDeclaration(node)) &&
					own(node)
			),
		description: (symbol: ts.Symbol) =>
			ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim(),
		tagText,
		tagsOf: (tags: ts.JSDocTagInfo[]): Tag[] =>
			tags
				.filter((tag) => ['param', 'returns', 'example', 'deprecated'].includes(tag.name))
				.map((tag) => ({
					name: tag.name,
					param: tag.text?.find((part) => part.kind === 'parameterName')?.text,
					text: tagText(tag)
				}))
	};
}

export type Context = ReturnType<typeof createContext>;
