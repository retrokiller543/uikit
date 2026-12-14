import ts from 'typescript';
import { createCollector } from './collect.ts';
import { createContext, FORMAT } from './context.ts';
import type { Api, ApiOptions, ComponentDoc, Entry, FunctionDoc, OtherDoc } from './model.ts';
import { componentComment, svelteSource } from './svelte.ts';
import { createTypeDocumenter } from './typedoc.ts';

// The API reference model. A TypeScript checker pass over the package's public entries produces
// the functions and types a page documents; render.ts turns them into Markdown.

export type * from './model.ts';

const defaultOwn = (file: string) =>
	file.includes('/packages/') && !file.includes('/node_modules/');

export function createApi({ entries: inputs, host, isOwn = defaultOwn }: ApiOptions): Api {
	const readFile = (file: string) => (host ?? ts.sys).readFile(file) ?? '';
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
	const context = createContext(program, isOwn);
	const { checker, resolve, typeDeclaration, description, tagsOf } = context;
	const collectTypes = createCollector(context);
	const documentType = createTypeDocumenter(context);

	const entries = inputs.map((input) => {
		const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(input.file)!);
		const exports = new Map<string, ts.Symbol>();
		const components = new Map<string, string>();

		for (const symbol of moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []) {
			exports.set(symbol.name, resolve(symbol));
			const source = svelteSource(symbol, checker);
			if (source) components.set(symbol.name, source);
		}

		return { ...input, exports, components };
	});
	const home = new Map<string, Entry>();

	for (const entry of entries) {
		for (const name of entry.exports.keys()) if (!home.has(name)) home.set(name, entry);
	}

	const isFunction = (symbol: ts.Symbol) =>
		(symbol.declarations ?? []).some(ts.isFunctionDeclaration);

	const isClass = (symbol: ts.Symbol) => (symbol.declarations ?? []).some(ts.isClassDeclaration);

	const isConstant = (symbol: ts.Symbol) =>
		(symbol.declarations ?? []).some(ts.isVariableDeclaration);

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

	function documentFunction(name: string, symbol: ts.Symbol): FunctionDoc {
		return {
			kind: 'function',
			name,
			heading: name,
			description: description(symbol),
			tags: tagsOf(symbol.getJsDocTags(checker)),
			signatures: signaturesOf(symbol).map(
				(signature) => `function ${name}${checker.signatureToString(signature, undefined, FORMAT)};`
			)
		};
	}

	function documentConstant(name: string, symbol: ts.Symbol): OtherDoc {
		const type = checker.getTypeOfSymbol(symbol);

		return {
			kind: 'other',
			name,
			heading: name,
			description: description(symbol),
			declaration: `const ${name}: ${checker.typeToString(type, undefined, FORMAT)};`
		};
	}

	function documentComponent(name: string, file: string): ComponentDoc {
		const props = `${name}Props`;

		return {
			kind: 'component',
			name,
			heading: name,
			description: componentComment(readFile(file)),
			props: home.get(props)?.exports.has(props) ? props : undefined
		};
	}

	return {
		entries,
		home,
		kind(name) {
			const symbol = home.get(name)?.exports.get(name);
			if (!symbol) return undefined;
			if (home.get(name)!.components.has(name)) return 'component';
			if (isFunction(symbol)) return 'function';
			if (isConstant(symbol)) return 'constant';
			if (isClass(symbol)) return 'class';
			return typeDeclaration(symbol) ? 'type' : undefined;
		},
		document(roots, exclude = []) {
			const skip = new Set(
				[...home].flatMap(([name, entry]) =>
					exclude.includes(entry.specifier) ? (entry.exports.get(name) ?? []) : []
				)
			);
			const lookup = (name: string) => home.get(name)?.exports.get(name);
			const functions = roots.values.flatMap((name) => {
				const symbol = lookup(name);
				return symbol && isFunction(symbol) ? [{ name, symbol }] : [];
			});
			const components = roots.values.flatMap((name) => {
				const file = home.get(name)?.components.get(name);
				return file ? [documentComponent(name, file)] : [];
			});
			const constants = roots.values.flatMap((name) => {
				const symbol = lookup(name);
				return symbol && !home.get(name)!.components.has(name) && isConstant(symbol)
					? [{ name, symbol }]
					: [];
			});
			const typeNames = [
				...roots.types,
				...roots.values,
				...components.flatMap((component) => component.props ?? [])
			];
			const typeRoots = typeNames.flatMap((name) => {
				const symbol = lookup(name);
				return symbol && typeDeclaration(symbol) ? [symbol] : [];
			});
			const types = new Map<ts.Symbol, true>();
			const reach = (list: ts.Type[], nodes: ts.Node[] = []) =>
				collectTypes(list, nodes, skip).forEach((symbol) => types.set(symbol, true));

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
				...components,
				...functions.map(({ name, symbol }) => documentFunction(name, symbol)),
				...constants.map(({ name, symbol }) => documentConstant(name, symbol)),
				...[...types.keys()].map(documentType)
			];
		}
	};
}
