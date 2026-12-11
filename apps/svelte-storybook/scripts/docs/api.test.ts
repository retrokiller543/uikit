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
		directoryExists: (dir) =>
			Object.keys(files).some((file) => file.startsWith(`${dir}/`)) ||
			(base.directoryExists?.(dir) ?? false),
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

	return api.document({ values: ['order'], types: [] });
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

function createDocs(code: string, values: string[]) {
	const file = '/virtual/index.ts';
	const api = createApi({
		entries: [{ specifier: 'pkg', file }],
		host: memoryHost({ [file]: code }),
		isOwn: (name) => name.startsWith('/virtual/')
	});

	return api.document({ values, types: [] });
}

describe('createApi components', () => {
	const files = {
		'/virtual/index.ts': `export { default as Rule } from './Rule.svelte';
export type { RuleProps } from './types.ts';`,
		'/virtual/types.ts': `import type { Foreign } from '/other/foreign.ts';
/** Props of Rule. */
export type RuleProps = Omit<Foreign, 'hidden'> & {
	/** Own prop. @default 'x' */
	own?: string;
};`,
		'/other/foreign.ts': `export type Foreign = { title?: string; hidden?: boolean };`,
		'/virtual/Rule.svelte': `<!--
	@component
	Draws a rule.

	@example
	\`\`\`svelte
	<Rule />
	\`\`\`
-->
<hr />`
	};
	const api = createApi({
		entries: [{ specifier: 'pkg', file: '/virtual/index.ts' }],
		host: memoryHost(files),
		isOwn: (name) => name.startsWith('/virtual/')
	});

	test('recognises an export re-exported from a .svelte file as a component', () => {
		expect(api.kind('Rule')).toBe('component');
		expect(api.kind('RuleProps')).toBe('type');
	});

	test('documents a component with its @component text and props type', () => {
		const [rule, props] = api.document({ values: ['Rule'], types: [] });

		expect(rule).toEqual({
			kind: 'component',
			name: 'Rule',
			heading: 'Rule',
			description: 'Draws a rule.\n\n**Example**\n\n```svelte\n<Rule />\n```',
			props: 'RuleProps'
		});
		expect(props).toMatchObject({ kind: 'object', name: 'RuleProps' });
	});

	test('lists own props and names the foreign type instead of its members', () => {
		const props = api.document({ values: [], types: ['RuleProps'] })[0];

		expect(props).toMatchObject({
			kind: 'object',
			rows: [{ name: 'own?', defaultValue: "'x'", description: 'Own prop.' }],
			inherits: [{ type: 'Foreign', except: ['hidden'] }]
		});
	});
});

describe('createApi intersections with unions', () => {
	const files = {
		'/virtual/index.ts': `export type { GaugeProps } from './types.ts';`,
		'/virtual/types.ts': `import type { Foreign } from '/other/foreign.ts';
type Native = Omit<Foreign, 'hidden' | 'id'>;
/** Exactly one name. */
type Name =
	| {
			/** A literal label. */
			label: string;
			ref?: never;
	  }
	| {
			label?: never;
			/** A reference. */
			ref: string;
	  };
/** Props of a gauge. */
export type GaugeProps = Native &
	Name & {
		/** Current value. @default 0 */
		value?: number;
	};`,
		'/other/foreign.ts': `export type Foreign = { title?: string; hidden?: boolean; id?: string };`
	};
	const api = createApi({
		entries: [{ specifier: 'pkg', file: '/virtual/index.ts' }],
		host: memoryHost(files),
		isOwn: (name) => name.startsWith('/virtual/')
	});
	const docs = api.document({ values: [], types: ['GaugeProps'] });

	test('tables the literal part and lists the named and exclusive parts', () => {
		expect(docs[0]).toMatchObject({
			kind: 'object',
			name: 'GaugeProps',
			rows: [{ name: 'value?', defaultValue: '0', description: 'Current value.' }],
			inherits: [{ type: 'Native', except: [] }],
			oneOf: [{ of: 'Name' }]
		});
	});

	test('documents the union alias with one table per alternative', () => {
		const name = docs.find((doc) => doc.name === 'Name');

		expect(name).toMatchObject({
			kind: 'union',
			alternatives: [
				[
					{ name: 'label', description: 'A literal label.' },
					{ name: 'ref?', type: 'never', description: '' }
				],
				[
					{ name: 'label?', type: 'never', description: '' },
					{ name: 'ref', description: 'A reference.' }
				]
			]
		});
	});

	test('says what an Omit alias contains', () => {
		const native = docs.find((doc) => doc.name === 'Native');

		expect(native).toMatchObject({
			kind: 'object',
			rows: [],
			inherits: [{ type: 'Foreign', except: ['hidden', 'id'] }]
		});
	});
});

describe('createApi constants', () => {
	const files = {
		'/virtual/index.ts': `
/** The default adapter. */
export const adapter: { read(): string } = { read: () => '' };
`
	};
	const api = createApi({
		entries: [{ specifier: 'pkg', file: '/virtual/index.ts' }],
		host: memoryHost(files),
		isOwn: (name) => name.startsWith('/virtual/')
	});

	test('documents an exported constant with its type', () => {
		expect(api.kind('adapter')).toBe('constant');
		expect(api.document({ values: ['adapter'], types: [] })).toEqual([
			{
				kind: 'other',
				name: 'adapter',
				heading: 'adapter',
				description: 'The default adapter.',
				declaration: 'const adapter: { read(): string; };'
			}
		]);
	});
});

describe('createApi classes', () => {
	const api = createApi({
		entries: [{ specifier: 'pkg', file: '/virtual/index.ts' }],
		host: memoryHost({
			'/virtual/index.ts': `
/** Fails with a code. */
export class Failure extends Error {
	/** The reason. */
	readonly code: string;
	private secret = 1;

	/**
	 * Creates a failure.
	 * @param code The reason.
	 */
	constructor(code: string, message: string) {
		super(message);
		this.code = code;
	}

	/** Describes the failure. */
	describe(prefix: string): string {
		return prefix + this.code;
	}

	/** Makes a failure from a code. */
	static of(code: string): Failure {
		return new Failure(code, code);
	}
}
`
		}),
		isOwn: (name) => name.startsWith('/virtual/')
	});

	test('documents the constructor, the public members and the static members', () => {
		expect(api.kind('Failure')).toBe('class');
		expect(api.document({ values: ['Failure'], types: [] })).toEqual([
			{
				kind: 'class',
				name: 'Failure',
				heading: 'Failure',
				description: 'Fails with a code.',
				signatures: ['new Failure(code: string, message: string): Failure;'],
				tags: [{ name: 'param', param: 'code', text: 'The reason.' }],
				rows: [
					{ name: 'code', type: 'string', defaultValue: '', description: 'The reason.' },
					{
						name: 'describe',
						type: '(prefix: string) => string',
						defaultValue: '',
						description: 'Describes the failure.'
					},
					{
						name: 'static of',
						type: '(code: string) => Failure',
						defaultValue: '',
						description: 'Makes a failure from a code.'
					}
				]
			}
		]);
	});
});
