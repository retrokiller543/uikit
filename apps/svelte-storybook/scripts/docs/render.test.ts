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
