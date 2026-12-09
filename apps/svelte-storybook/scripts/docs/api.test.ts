import ts from 'typescript';
import { describe, expect, test } from 'vitest';
import { createApi } from './api.ts';

const source = `
export interface Base {
	/** Identifiers to order. */
	items: string[];
}

export type Direction = 'asc' | 'desc';

export type OrderOptions = Base & {
	/**
	 * Sort direction.
	 * @default 'asc'
	 */
	direction?: Direction;
	/** Called with a value | another. */
	onChange?(value: string | number): void;
};

export interface Result {
	count: number;
}

/**
 * Orders things.
 * @param options What to order.
 * @returns The outcome.
 */
export function order(options: OrderOptions): Result {
	return { count: options.items.length };
}
`;

function memoryHost(files: Record<string, string>): ts.CompilerHost {
	const base = ts.createCompilerHost({});

	return {
		...base,
		fileExists: (file) => file in files || base.fileExists(file),
		readFile: (file) => files[file] ?? base.readFile(file),
		getSourceFile: (file, ...rest) =>
			file in files
				? ts.createSourceFile(file, files[file], ts.ScriptTarget.ES2022)
				: base.getSourceFile(file, ...rest)
	};
}

function documentOrder() {
	const file = '/virtual/index.ts';
	const api = createApi({
		entries: [{ specifier: 'pkg', file }],
		host: memoryHost({ [file]: source }),
		isOwn: (name) => name.startsWith('/virtual/')
	});

	return api.document({ functions: ['order'], types: [] });
}

describe('createApi', () => {
	test('documents a function with its JSDoc tags and signature', () => {
		const docs = documentOrder();

		const [fn] = docs;

		expect(fn).toMatchObject({
			kind: 'function',
			name: 'order',
			description: 'Orders things.',
			signatures: ['function order(options: OrderOptions): Result;'],
			tags: [
				{ name: 'param', param: 'options', text: 'What to order.' },
				{ name: 'returns', text: 'The outcome.' }
			]
		});
	});

	test('lists reachable types in reachability order', () => {
		const docs = documentOrder();

		expect(docs.map((doc) => doc.name)).toEqual([
			'order',
			'OrderOptions',
			'Base',
			'Direction',
			'Result'
		]);
	});

	test('flattens an intersection into one table with defaults and optional marks', () => {
		const docs = documentOrder();

		const options = docs.find((doc) => doc.name === 'OrderOptions');

		expect(options).toMatchObject({
			kind: 'object',
			header: 'Option',
			rows: [
				{ name: 'items', type: 'string[]', defaultValue: '', description: 'Identifiers to order.' },
				{
					name: 'direction?',
					type: 'Direction',
					defaultValue: "'asc'",
					description: 'Sort direction.'
				},
				{ name: 'onChange?', type: '(value: string | number) => void' }
			]
		});
	});

	test('prints a union alias as a declaration without export', () => {
		const docs = documentOrder();

		const direction = docs.find((doc) => doc.name === 'Direction');

		expect(direction).toMatchObject({
			kind: 'other',
			declaration: `type Direction = 'asc' | 'desc';`
		});
	});

	test('leaves types used only inside a function body undocumented', () => {
		const code = `${source}
type Hidden = { secret: number };
export function peek(options: OrderOptions): Result {
	const hidden: Hidden = { secret: options.items.length };
	return { count: hidden.secret };
}
`;

		const docs = createDocs(code, ['peek']);

		expect(docs.map((doc) => doc.name)).not.toContain('Hidden');
		expect(docs.map((doc) => doc.name)).toContain('OrderOptions');
	});

	test('documents a non-exported type that a signature declares', () => {
		const code = `${source}
type Shown = { value: number };
export function show(input: Shown): void {}
`;

		const docs = createDocs(code, ['show']);

		expect(docs.map((doc) => doc.name)).toContain('Shown');
	});
});

function createDocs(code: string, functions: string[]) {
	const file = '/virtual/index.ts';
	const api = createApi({
		entries: [{ specifier: 'pkg', file }],
		host: memoryHost({ [file]: code }),
		isOwn: (name) => name.startsWith('/virtual/')
	});

	return api.document({ functions, types: [] });
}
