import { describe, expect, test } from 'vitest';
import type { Doc } from './api.ts';
import { findGaps, renderDocs, renderPage, slug } from './render.ts';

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
		],
		inherits: []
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
				rows: [{ name: 'x', type: 'string', defaultValue: '', description: text }],
				inherits: []
			}
		]);

		expect(markdown).not.toContain('{@link');
		expect(markdown).toContain(`See ${expected}.`);
		expect(markdown).toContain(`- \`a\` ${expected}`);
		expect(markdown).toContain(`**Returns:** ${expected}`);
		expect(markdown).toContain(`| ${expected} |`);
	});
});

describe('renderDocs components', () => {
	test('renders a component with its description and props type', () => {
		const markdown = renderDocs([
			{
				kind: 'component',
				name: 'Rule',
				heading: 'Rule',
				description: 'Draws a rule.',
				props: 'RuleProps'
			}
		]);

		expect(markdown).toBe('### Rule\n\nDraws a rule.\n\n**Props:** `RuleProps`');
	});

	test('names the types whose members an object takes without listing them', () => {
		const markdown = renderDocs([
			{
				kind: 'object',
				name: 'RuleProps',
				heading: 'RuleProps',
				description: 'Props.',
				header: 'Member',
				rows: [],
				inherits: [{ type: 'HTMLAttributes<HTMLHRElement>', except: [] }]
			}
		]);

		expect(markdown).toContain('Also takes every member of `HTMLAttributes<HTMLHRElement>`.');
	});
});

describe('findGaps', () => {
	test('reports undocumented declarations and members', () => {
		const gaps = findGaps(docs);

		expect(gaps).toEqual(['OrderOptions', 'OrderOptions.flag']);
	});

	test('reports a component without an @component description', () => {
		const gaps = findGaps([{ kind: 'component', name: 'Rule', heading: 'Rule', description: '' }]);

		expect(gaps).toEqual(['Rule']);
	});
});

describe('renderDocs unions and intersections', () => {
	const union: Doc = {
		kind: 'union',
		name: 'Name',
		heading: 'Name',
		description: 'Exactly one name.',
		alternatives: [
			[{ name: 'label', type: 'string', defaultValue: '', description: 'A label.' }],
			[{ name: 'ref?', type: 'never', defaultValue: '', description: '' }]
		]
	};

	test('renders one table per alternative', () => {
		const markdown = renderDocs([union]);

		expect(markdown).toContain('**Alternative 1**');
		expect(markdown).toContain('**Alternative 2**');
		expect(markdown).toContain('| `label` | `string` |  | A label. |');
	});

	test('says which parts an object is combined with', () => {
		const markdown = renderDocs([
			{
				kind: 'object',
				name: 'GaugeProps',
				heading: 'GaugeProps',
				description: 'Props.',
				header: 'Member',
				rows: [],
				inherits: [{ type: 'HTMLMeterAttributes', except: ['value', 'min'] }],
				oneOf: [{ of: 'Name' }, { among: ['Focused', 'Composed'] }]
			}
		]);

		expect(markdown).toContain(
			'Also takes every `HTMLMeterAttributes` member except `value`, `min`.'
		);
		expect(markdown).toContain('Takes exactly one alternative of `Name`.');
		expect(markdown).toContain('Takes exactly one of `Focused` or `Composed`.');
	});

	test('findGaps reports an undescribed member inside an alternative', () => {
		expect(findGaps([union])).toEqual(['Name.ref']);
	});
});

describe('slug', () => {
	test('matches the anchor of a generic heading', () => {
		expect(slug('OrderOptions<Id extends SortableId>')).toBe('orderoptionsid-extends-sortableid');
	});
});

describe('class pages', () => {
	const doc: Doc = {
		kind: 'class',
		name: 'Failure',
		heading: 'Failure',
		description: 'Fails with a code.',
		signatures: ['new Failure(code: string): Failure;'],
		tags: [{ name: 'param', param: 'code', text: 'The reason.' }],
		rows: [
			{ name: 'code', type: 'string', defaultValue: '', description: 'The reason.' },
			{ name: 'reset', type: '() => void', defaultValue: '', description: '' }
		]
	};

	test('renders the constructor, its parameters and the member table', () => {
		const text = renderDocs([doc]);

		expect(text).toContain('### Failure');
		expect(text).toContain('new Failure(code: string): Failure;');
		expect(text).toContain('- `code` The reason.');
		expect(text).toContain('| `code` | `string` |');
	});

	test('reports a class without a description and its members without one', () => {
		expect(findGaps([{ ...doc, description: '' }])).toEqual(['Failure', 'Failure.reset']);
	});
});

describe('renderPage note', () => {
	const page = (note?: string) => renderPage({ title: 'Widget', imports: ['pkg'], docs: [], note });

	test('puts the note in its own paragraph between the import line and the API heading', () => {
		const markdown = page('See the reference.');

		expect(markdown).toContain(
			'The exports documented here come from `pkg`.\n\nSee the reference.\n\n## API'
		);
	});

	test('leaves no gap between the import line and the API heading without a note', () => {
		const markdown = page();

		expect(markdown).toContain('The exports documented here come from `pkg`.\n\n## API');
		expect(markdown).not.toContain('\n\n\n');
	});
});
