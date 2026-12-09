import ts from 'typescript';

// Checker helpers shared by the documentation passes.

export const FORMAT = ts.TypeFormatFlags.NoTruncation;
export const flatten = (text: string) => text.replace(/\s+/g, ' ').trim();

export type TypeDeclaration =
	ts.InterfaceDeclaration | ts.TypeAliasDeclaration | ts.EnumDeclaration;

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
						ts.isEnumDeclaration(node)) &&
					own(node)
			),
		description: (symbol: ts.Symbol) =>
			ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim(),
		tagText: (tag: ts.JSDocTagInfo) =>
			(tag.text ?? [])
				.filter((part) => part.kind !== 'parameterName')
				.map((part) => part.text)
				.join('')
				.trim()
	};
}

export type Context = ReturnType<typeof createContext>;
