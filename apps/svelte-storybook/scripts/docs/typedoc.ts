import ts from 'typescript';
import { flatten, FORMAT, type Context } from './context.ts';
import type { Doc, Inherited, ObjectDoc, OneOf, Row } from './model.ts';

// Documents a type declaration: a member table for object types, one table per alternative for a
// union of object literals, and for an intersection with unions its literal members plus the named
// parts and the alternatives it is combined with.

const unwrap = (node: ts.TypeNode): ts.TypeNode =>
	ts.isParenthesizedTypeNode(node) ? unwrap(node.type) : node;

export function createTypeDocumenter(ctx: Context) {
	const { checker, own, typeDeclaration, description, tagText } = ctx;

	const isUnionPart = (node: ts.TypeNode) =>
		ts.isUnionTypeNode(node) || checker.getTypeAtLocation(node).isUnion();

	function isObjectLike(symbol: ts.Symbol, declaration: ts.Declaration) {
		if (ts.isInterfaceDeclaration(declaration)) return true;
		if (!ts.isTypeAliasDeclaration(declaration)) return false;

		const type = checker.getDeclaredTypeOfSymbol(symbol);
		const objectish = (t: ts.Type): boolean =>
			t.isIntersection()
				? t.types.every(objectish)
				: !!(t.flags & (ts.TypeFlags.Object | ts.TypeFlags.NonPrimitive));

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

	const isOwnMember = (property: ts.Symbol) => (property.declarations ?? []).some(own);
	const rowsOf = (node: ts.TypeNode, within: ts.Declaration) =>
		checker
			.getPropertiesOfType(checker.getTypeAtLocation(node))
			.filter(isOwnMember)
			.map((property) => rowOf(property, within));

	/** The parts a declaration is written as: heritage clauses, intersected types or the one type. */
	function writtenParts(declaration: ts.Declaration): ts.TypeNode[] {
		if (ts.isInterfaceDeclaration(declaration)) {
			return (declaration.heritageClauses ?? []).flatMap((clause) => [...clause.types]);
		}
		if (!ts.isTypeAliasDeclaration(declaration)) return [];
		const node = unwrap(declaration.type);

		return ts.isIntersectionTypeNode(node) ? node.types.map(unwrap) : [node];
	}

	/** `Omit<T, 'a' | 'b'>` reads as every member of `T` except `a` and `b`. */
	function inherited(node: ts.TypeNode): Inherited {
		if (ts.isTypeReferenceNode(node) && node.typeName.getText() === 'Omit') {
			const [base, keys] = node.typeArguments ?? [];
			if (base && keys) {
				const names = ts.isUnionTypeNode(unwrap(keys))
					? (unwrap(keys) as ts.UnionTypeNode).types
					: [keys];
				return {
					type: flatten(base.getText()),
					except: names.map((name) => flatten(name.getText()).replace(/^['"]|['"]$/g, ''))
				};
			}
		}
		return { type: flatten(node.getText()), except: [] };
	}

	/** Parts that bring in members the table does not list. */
	function inheritedTypes(parts: ts.TypeNode[], listed: Set<string>): Inherited[] {
		return parts
			.filter(
				(node) =>
					!isUnionPart(node) &&
					checker
						.getPropertiesOfType(checker.getTypeAtLocation(node))
						.some((property) => !listed.has(property.name))
			)
			.map(inherited);
	}

	function oneOf(node: ts.TypeNode): OneOf {
		return ts.isUnionTypeNode(node)
			? { among: node.types.map((alternative) => flatten(alternative.getText())) }
			: { of: flatten(node.getText()) };
	}

	function documentType(symbol: ts.Symbol): Doc {
		const declaration = typeDeclaration(symbol)!;
		const sourceFile = declaration.getSourceFile();
		const name = symbol.name;
		const params = 'typeParameters' in declaration ? declaration.typeParameters : undefined;
		const heading = params?.length ? `${name}<${params.map((p) => p.getText()).join(', ')}>` : name;
		const base = { name, heading, description: description(symbol) };
		const header: ObjectDoc['header'] = name.endsWith('Options') ? 'Option' : 'Member';
		const parts = writtenParts(declaration);
		const written = ts.isTypeAliasDeclaration(declaration) ? unwrap(declaration.type) : undefined;

		if (
			written &&
			ts.isUnionTypeNode(written) &&
			written.types.every((t) => ts.isTypeLiteralNode(unwrap(t)))
		) {
			return {
				...base,
				kind: 'union',
				alternatives: written.types.map((alternative) => rowsOf(unwrap(alternative), declaration))
			};
		}

		if (written && ts.isIntersectionTypeNode(written) && parts.some(isUnionPart)) {
			const literals = parts.filter(ts.isTypeLiteralNode);
			const rows = literals.flatMap((literal) => rowsOf(literal, declaration));

			return {
				...base,
				kind: 'object',
				header,
				rows,
				inherits: inheritedTypes(
					parts.filter((part) => !ts.isTypeLiteralNode(part)),
					new Set()
				),
				oneOf: parts.filter(isUnionPart).map(oneOf)
			};
		}

		if (isObjectLike(symbol, declaration)) {
			const listed = checker
				.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol))
				.filter(isOwnMember);

			return {
				...base,
				kind: 'object',
				header,
				rows: listed.map((property) => rowOf(property, declaration)),
				inherits: inheritedTypes(parts, new Set(listed.map((property) => property.name)))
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

	return documentType;
}
