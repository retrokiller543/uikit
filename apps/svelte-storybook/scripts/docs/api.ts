import ts from 'typescript';

// The API reference model. A TypeScript checker pass over the package's public entries produces
// the functions and types a page documents; render.ts turns them into Markdown.

export type Tag = { name: string; param?: string; text: string };
export type Row = { name: string; type: string; defaultValue: string; description: string };

type Base = { name: string; heading: string; description: string };
export type FunctionDoc = Base & { kind: 'function'; signatures: string[]; tags: Tag[] };
export type ObjectDoc = Base & { kind: 'object'; header: 'Option' | 'Member'; rows: Row[] };
export type OtherDoc = Base & { kind: 'other'; declaration: string };
export type Doc = FunctionDoc | ObjectDoc | OtherDoc;

export type EntryInput = { specifier: string; file: string };
export type Entry = EntryInput & { exports: Map<string, ts.Symbol> };
export type Roots = { functions: string[]; types: string[] };

export type Api = {
	entries: Entry[];
	/** The most specific entry exporting each public name (the root entry comes last). */
	home: Map<string, Entry>;
	/** Whether a public export is a function, a type, or neither. */
	kind(name: string): 'function' | 'type' | undefined;
	/** Documents the named public exports plus every own type reachable from them. */
	document(roots: Roots): Doc[];
};

export type ApiOptions = {
	entries: EntryInput[];
	host?: ts.CompilerHost;
	/** Whether a file is part of our own packages, so its declarations are documented. */
	isOwn?: (fileName: string) => boolean;
};

const FORMAT = ts.TypeFormatFlags.NoTruncation;
const flatten = (text: string) => text.replace(/\s+/g, ' ').trim();
const defaultOwn = (file: string) =>
	file.includes('/packages/') && !file.includes('/node_modules/');

export function createApi({ entries: inputs, host, isOwn = defaultOwn }: ApiOptions): Api {
	const program = ts.createProgram(
		inputs.map((input) => input.file),
		{
			moduleResolution: ts.ModuleResolutionKind.Bundler,
			module: ts.ModuleKind.ESNext,
			target: ts.ScriptTarget.ES2022,
			strict: true,
			noEmit: true,
			skipLibCheck: true,
			allowImportingTsExtensions: true
		},
		host
	);
	const checker = program.getTypeChecker();
	const own = (node: ts.Node) => isOwn(node.getSourceFile().fileName);
	const resolve = (symbol: ts.Symbol) =>
		symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;

	const entries = inputs.map((input) => {
		const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(input.file)!);
		const exports = new Map<string, ts.Symbol>();

		for (const symbol of moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []) {
			exports.set(symbol.name, resolve(symbol));
		}

		return { ...input, exports };
	});
	const home = new Map<string, Entry>();

	for (const entry of entries) {
		for (const name of entry.exports.keys()) if (!home.has(name)) home.set(name, entry);
	}

	const isFunction = (symbol: ts.Symbol) =>
		(symbol.declarations ?? []).some(ts.isFunctionDeclaration);
	const typeDeclaration = (symbol: ts.Symbol) =>
		symbol.declarations?.find(
			(node): node is ts.InterfaceDeclaration | ts.TypeAliasDeclaration | ts.EnumDeclaration =>
				(ts.isInterfaceDeclaration(node) ||
					ts.isTypeAliasDeclaration(node) ||
					ts.isEnumDeclaration(node)) &&
				own(node)
		);
	const description = (symbol: ts.Symbol) =>
		ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
	const tagText = (tag: ts.JSDocTagInfo) =>
		(tag.text ?? [])
			.filter((part) => part.kind !== 'parameterName')
			.map((part) => part.text)
			.join('')
			.trim();

	function collectTypes(types: ts.Type[], nodes: ts.Node[] = []): ts.Symbol[] {
		const found = new Map<ts.Symbol, true>();
		const seen = new Set<ts.Type>();

		const register = (symbol: ts.Symbol | undefined) => {
			const declaration = symbol && typeDeclaration(symbol);
			if (!symbol || !declaration || found.has(symbol)) return;
			found.set(symbol, true);
			visit(checker.getDeclaredTypeOfSymbol(symbol));
			visitNode(declaration);
		};

		// The checker flattens unions of aliases into their members, so the names a declaration
		// writes down are followed syntactically too.
		function visitNode(node: ts.Node): void {
			if (ts.isTypeReferenceNode(node) || ts.isExpressionWithTypeArguments(node)) {
				const name = ts.isTypeReferenceNode(node) ? node.typeName : node.expression;
				const symbol = checker.getSymbolAtLocation(name);
				register(symbol && resolve(symbol));
			}
			ts.forEachChild(node, visitNode);
		}

		function visit(type: ts.Type | undefined): void {
			if (!type || seen.has(type)) return;
			seen.add(type);
			register(type.aliasSymbol);
			type.aliasTypeArguments?.forEach(visit);

			if (type.flags & ts.TypeFlags.TypeParameter) {
				visit(checker.getBaseConstraintOfType(type));
				return;
			}
			if (type.isUnionOrIntersection()) return type.types.forEach(visit);
			if (!(type.flags & ts.TypeFlags.Object)) return;

			const object = type as ts.ObjectType;
			if (object.objectFlags & ts.ObjectFlags.Reference) {
				checker.getTypeArguments(object as ts.TypeReference).forEach(visit);
			}
			const declaration = type.symbol?.declarations?.[0];
			if (!type.aliasSymbol) register(type.symbol);
			// Types from lib and node_modules (HTMLElement, Snippet) stay opaque.
			if (!declaration || !own(declaration)) return;

			for (const property of checker.getPropertiesOfType(type)) {
				visit(
					checker.getTypeOfSymbolAtLocation(property, property.valueDeclaration ?? declaration)
				);
			}
			for (const signature of [...type.getCallSignatures(), ...type.getConstructSignatures()]) {
				visitSignature(signature);
			}
			for (const info of checker.getIndexInfosOfType(type)) {
				visit(info.keyType);
				visit(info.type);
			}
		}

		function visitSignature(signature: ts.Signature) {
			for (const parameter of signature.getParameters()) {
				visit(
					checker.getTypeOfSymbolAtLocation(
						parameter,
						parameter.valueDeclaration ?? signature.declaration!
					)
				);
			}
			visit(signature.getReturnType());
			signature.getTypeParameters()?.forEach(visit);
		}

		for (const type of types) visit(type);
		nodes.forEach(visitNode);
		return [...found.keys()];
	}

	function signaturesOf(symbol: ts.Symbol): ts.Signature[] {
		const declarations = (symbol.declarations ?? []).filter(ts.isFunctionDeclaration);
		const overloads = declarations.filter((declaration) => !declaration.body);
		const chosen = overloads.length > 0 ? overloads : declarations.slice(0, 1);

		return chosen.flatMap((declaration) => checker.getSignatureFromDeclaration(declaration) ?? []);
	}

	/** The written types of a signature; the body is implementation and never documented. */
	function signatureSyntax(signature: ts.Signature): ts.Node[] {
		const declaration = signature.declaration;
		if (!declaration || !ts.isFunctionDeclaration(declaration)) return [];

		return [
			...(declaration.typeParameters ?? []),
			...declaration.parameters.flatMap((parameter) => parameter.type ?? []),
			...(declaration.type ? [declaration.type] : [])
		];
	}

	function tagsOf(symbol: ts.Symbol): Tag[] {
		return symbol
			.getJsDocTags(checker)
			.filter((tag) => ['param', 'returns', 'example', 'deprecated'].includes(tag.name))
			.map((tag) => ({
				name: tag.name,
				param: tag.text?.find((part) => part.kind === 'parameterName')?.text,
				text: tagText(tag)
			}));
	}

	function documentFunction(name: string, symbol: ts.Symbol): FunctionDoc {
		return {
			kind: 'function',
			name,
			heading: name,
			description: description(symbol),
			tags: tagsOf(symbol),
			signatures: signaturesOf(symbol).map(
				(signature) => `function ${name}${checker.signatureToString(signature, undefined, FORMAT)};`
			)
		};
	}

	function isObjectLike(symbol: ts.Symbol, declaration: ts.Declaration) {
		if (ts.isInterfaceDeclaration(declaration)) return true;
		if (!ts.isTypeAliasDeclaration(declaration)) return false;

		const type = checker.getDeclaredTypeOfSymbol(symbol);
		const objectish = (t: ts.Type): boolean =>
			t.isIntersection() ? t.types.every(objectish) : !!(t.flags & ts.TypeFlags.Object);

		return objectish(type) && type.getCallSignatures().length === 0;
	}

	function rowOf(property: ts.Symbol, within: ts.Declaration): Row {
		const declaration = property.valueDeclaration ?? property.declarations?.[0] ?? within;
		const optional = property.flags & ts.SymbolFlags.Optional ? '?' : '';
		const type = checker.getTypeOfSymbolAtLocation(property, declaration);
		const methodSignatures = checker.getNonNullableType(type).getCallSignatures();
		let text: string;

		if (ts.isPropertySignature(declaration) && declaration.type) text = declaration.type.getText();
		else if (ts.isMethodSignature(declaration) && methodSignatures.length > 0) {
			text = methodSignatures
				.map((signature) =>
					checker.signatureToString(
						signature,
						declaration,
						FORMAT | ts.TypeFormatFlags.WriteArrowStyleSignature
					)
				)
				.join(' | ');
		} else text = checker.typeToString(type, declaration, FORMAT);

		return {
			name: property.name + optional,
			type: flatten(text),
			defaultValue: flatten(
				property
					.getJsDocTags(checker)
					.filter((tag) => tag.name === 'default')
					.map(tagText)
					.join(' ')
			),
			description: flatten(description(property))
		};
	}

	function documentType(symbol: ts.Symbol): Doc {
		const declaration = typeDeclaration(symbol)!;
		const sourceFile = declaration.getSourceFile();
		const name = symbol.name;
		const params = 'typeParameters' in declaration ? declaration.typeParameters : undefined;
		const heading = params?.length ? `${name}<${params.map((p) => p.getText()).join(', ')}>` : name;
		const base = { name, heading, description: description(symbol) };

		if (isObjectLike(symbol, declaration)) {
			const type = checker.getDeclaredTypeOfSymbol(symbol);

			return {
				...base,
				kind: 'object',
				header: name.endsWith('Options') ? 'Option' : 'Member',
				rows: checker.getPropertiesOfType(type).map((property) => rowOf(property, declaration))
			};
		}

		const printed = ts
			.createPrinter({ removeComments: true })
			.printNode(ts.EmitHint.Unspecified, declaration, sourceFile);

		return {
			...base,
			kind: 'other',
			declaration: printed.replace(/^(export\s+)?(declare\s+)?/, '')
		};
	}

	return {
		entries,
		home,
		kind(name) {
			const symbol = home.get(name)?.exports.get(name);
			if (!symbol) return undefined;
			return isFunction(symbol) ? 'function' : typeDeclaration(symbol) ? 'type' : undefined;
		},
		document(roots) {
			const lookup = (name: string) => home.get(name)?.exports.get(name);
			const functions = roots.functions.flatMap((name) => {
				const symbol = lookup(name);
				return symbol && isFunction(symbol) ? [{ name, symbol }] : [];
			});
			const typeRoots = roots.types.flatMap((name) => {
				const symbol = lookup(name);
				return symbol && typeDeclaration(symbol) ? [symbol] : [];
			});
			const types = new Map<ts.Symbol, true>();
			const reach = (list: ts.Type[], nodes: ts.Node[] = []) =>
				collectTypes(list, nodes).forEach((symbol) => types.set(symbol, true));

			for (const { symbol } of functions) {
				reach(
					signaturesOf(symbol).flatMap((signature) => [
						...signature
							.getParameters()
							.map((parameter) =>
								checker.getTypeOfSymbolAtLocation(parameter, parameter.valueDeclaration!)
							),
						signature.getReturnType(),
						...(signature.getTypeParameters() ?? [])
					]),
					signaturesOf(symbol).flatMap(signatureSyntax)
				);
			}
			reach(typeRoots.map((symbol) => checker.getDeclaredTypeOfSymbol(symbol)));
			for (const symbol of typeRoots) types.set(symbol, true);

			return [
				...functions.map(({ name, symbol }) => documentFunction(name, symbol)),
				...[...types.keys()].map(documentType)
			];
		}
	};
}
