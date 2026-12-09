import { describe, expect, test } from 'vitest';
import type { Doc } from './api.ts';
import { findGaps, renderDocs, slug } from './render.ts';

const docs: Doc[] = [
	{
		kind: 'function',
		name: 'order',
		heading: 'order',
		description: 'Orders things.',
		signatures: ['function order(options: OrderOptions): Result;'],
		tags: [{ name: 'param', param: 'options', text: 'What to order.' }]
	},
	{
		kind: 'object',
		name: 'OrderOptions',
		heading: 'OrderOptions<Id>',
		description: '',
		header: 'Option',
		rows: [
			{ name: 'id?', type: 'string | number', defaultValue: "'a'", description: 'The id.' },
			{ name: 'flag', type: 'boolean', defaultValue: '', description: '' }
		]
	}
];

describe('renderDocs', () => {
	test('renders a function with its signature block and parameters', () => {
		const markdown = renderDocs(docs);

		expect(markdown).toContain('### order\n\nOrders things.\n\n```ts\nfunction order(');
		expect(markdown).toContain('**Parameters**\n\n- `options` What to order.');
	});

	test('renders an object table that escapes pipes in types', () => {
		const markdown = renderDocs(docs);

		expect(markdown).toContain('| Option | Type | Default | Description |');
		expect(markdown).toContain("| `id?` | `string \\| number` | `'a'` | The id. |");
	});
});

const fn = (patch: Partial<Extract<Doc, { kind: 'function' }>>): Doc => ({
	kind: 'function',
	name: 'f',
	heading: 'f',
	description: '',
	signatures: ['function f(): void;'],
	tags: [],
	...patch
});

describe('renderDocs examples', () => {
	test('fences an example without a fence as svelte, keeping its indentation', () => {
		const example = '<input\n\t{@attach autofocus({ select: true })}\n/>';

		const markdown = renderDocs([fn({ tags: [{ name: 'example', text: `\n${example}\n` }] })]);

		expect(markdown).toContain(`**Example**\n\n\`\`\`svelte\n${example}\n\`\`\``);
	});

	test('leaves an example that already has a fence alone', () => {
		const example = '```ts\nf();\n```';

		const markdown = renderDocs([fn({ tags: [{ name: 'example', text: example }] })]);

		expect(markdown).toContain(`**Example**\n\n${example}`);
		expect(markdown).not.toContain('```svelte');
	});
});

describe('renderDocs links', () => {
	test.each([
		['{@link autofocus}', '`autofocus`'],
		['{@link autofocus the attachment}', '`the attachment`'],
		['{@link autofocus | the attachment}', '`the attachment`'],
		['{@linkcode autofocus}', '`autofocus`'],
		['{@linkplain autofocus}', '`autofocus`']
	])('renders %s as inline code', (text, expected) => {
		const markdown = renderDocs([
			fn({
				description: `See ${text}.`,
				tags: [
					{ name: 'param', param: 'a', text },
					{ name: 'returns', text },
					{ name: 'deprecated', text }
				]
			}),
			{
				kind: 'object',
				name: 'O',
				heading: 'O',
				description: text,
				header: 'Member',
				rows: [{ name: 'x', type: 'string', defaultValue: '', description: text }]
			}
		]);

		expect(markdown).not.toContain('{@link');
		expect(markdown).toContain(`See ${expected}.`);
		expect(markdown).toContain(`- \`a\` ${expected}`);
		expect(markdown).toContain(`**Returns:** ${expected}`);
		expect(markdown).toContain(`| ${expected} |`);
	});
});

describe('findGaps', () => {
	test('reports undocumented declarations and members', () => {
		const gaps = findGaps(docs);

		expect(gaps).toEqual(['OrderOptions', 'OrderOptions.flag']);
	});
});

describe('slug', () => {
	test('matches the anchor of a generic heading', () => {
		expect(slug('OrderOptions<Id extends SortableId>')).toBe('orderoptionsid-extends-sortableid');
	});
});
