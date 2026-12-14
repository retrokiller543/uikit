import ts from 'typescript';
import type { Context } from './context.ts';

/**
 * The own types reachable from some types and written type nodes, in reachability order. Types
 * from lib and node_modules (HTMLElement, Snippet) stay opaque, and so do the `skip` symbols:
 * they are neither collected nor followed.
 */
export function createCollector({ checker, own, resolve, typeDeclaration }: Context) {
	function collectTypes(
		types: ts.Type[],
		nodes: ts.Node[] = [],
		skip: ReadonlySet<ts.Symbol> = new Set()
	): ts.Symbol[] {
		const found = new Map<ts.Symbol, true>();
		const seen = new Set<ts.Type>();

		const register = (symbol: ts.Symbol | undefined) => {
			const declaration = symbol && typeDeclaration(symbol);
			if (!symbol || !declaration || found.has(symbol) || skip.has(symbol)) return;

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
			if (skip.has(type.aliasSymbol ?? type.symbol)) return;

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

	return collectTypes;
}
