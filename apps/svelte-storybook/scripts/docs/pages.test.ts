import { describe, expect, test } from 'vitest';
import {
	appendLocalComponents,
	cleanStorybookPage,
	examplesOnly,
	inlineOtherStories,
	parseStoryImports,
	restoreTypeImports
} from './stories.ts';

const page = `# attachments-tooltip

ID: attachments-tooltip

## Stories

### Playground

Story ID: attachments-tooltip--playground

\`\`\`
<script>
  import { tooltip } from '@tosic/uikit-svelte/attachments';
</script>

# not a heading
\`\`\`

## Props

| a | b |
`;

describe('cleanStorybookPage', () => {
	test('drops id lines, renames Stories and tags bare fences', () => {
		const cleaned = cleanStorybookPage(page);

		expect(cleaned).not.toMatch(/^# attachments-tooltip/);
		expect(cleaned).not.toContain('ID: ');
		expect(cleaned).toContain('## Examples');
		expect(cleaned).toContain('```svelte\n<script>');
	});

	test('keeps other sections and fenced content as it comes', () => {
		const cleaned = cleanStorybookPage(page);

		expect(cleaned).toContain('# not a heading\n```');
		expect(cleaned).toContain('## Props\n\n| a | b |');
	});
});

describe('examplesOnly', () => {
	test('keeps the examples and drops the description and props before them', () => {
		const markdown = 'Intro.\n\n## Props\n\n```\ntype P = {};\n```\n\n## Examples\n\n### One';

		expect(examplesOnly(markdown)).toBe('## Examples\n\n### One');
	});

	test('returns a page without examples unchanged', () => {
		expect(examplesOnly('Intro only.')).toBe('Intro only.');
	});
});

describe('parseStoryImports', () => {
	test('splits value and type imports from the package', () => {
		const source = `<script module lang="ts">
	import { tooltip, type TooltipPlacement } from '@tosic/uikit-svelte/attachments';
	import type { FloatingSide } from '@tosic/uikit-svelte';
	import { other } from 'elsewhere';
</script>`;

		const imports = parseStoryImports(source);

		expect(imports.values).toEqual([
			{ specifier: '@tosic/uikit-svelte/attachments', name: 'tooltip' }
		]);
		expect(imports.types).toEqual([
			{ specifier: '@tosic/uikit-svelte/attachments', name: 'TooltipPlacement' },
			{ specifier: '@tosic/uikit-svelte', name: 'FloatingSide' }
		]);
	});
});

describe('inlineOtherStories', () => {
	const shown = `## Examples

### One

\`\`\`svelte
<A />
\`\`\`

### Other Stories

Get the code of one of these stories with the tool.

- Loading (components-a--loading)
- Link (components-a--link)

## Props

| a | b |`;

	test('replaces the id list with each remaining story and keeps what follows', async () => {
		const loaded: string[] = [];
		const result = await inlineOtherStories(shown, async (id) => {
			loaded.push(id);
			return `\`\`\`svelte\n<${id} />\n\`\`\``;
		});

		expect(loaded).toEqual(['components-a--loading', 'components-a--link']);
		expect(result).not.toContain('Other Stories');
		expect(result).toContain('### Loading\n\n```svelte\n<components-a--loading />\n```');
		expect(result).toContain('### Link\n\n```svelte\n<components-a--link />');
		expect(result).toContain('## Props\n\n| a | b |');
	});

	test('handles a trailing list and a page without one', async () => {
		const trailing = '### One\n\nx\n\n### Other Stories\n\nHint.\n\n- Two (a--two)\n';

		expect(await inlineOtherStories(trailing, async () => 'body')).toBe(
			'### One\n\nx\n\n### Two\n\nbody'
		);
		expect(await inlineOtherStories('### One', async () => 'unused')).toBe('### One');
	});
});

describe('restoreTypeImports', () => {
	const types = [{ specifier: '@tosic/uikit-svelte/popover', name: 'PopoverOpenChangeEvent' }];
	const example = (imports: string, usage: string) =>
		`\`\`\`svelte\n<script lang="ts">\n${imports}\n\t${usage}\n</script>\n\n<Popover />\n\`\`\``;

	test('adds a type used by the example to the import from the same path', () => {
		const usage = 'function record(event: PopoverOpenChangeEvent) {}';
		const before = example(`\timport { Popover } from '@tosic/uikit-svelte/popover';`, usage);

		expect(restoreTypeImports(before, types)).toBe(
			example(
				`\timport { Popover, type PopoverOpenChangeEvent } from '@tosic/uikit-svelte/popover';`,
				usage
			)
		);
	});

	test('adds an import line when the example imports nothing from that path', () => {
		const result = restoreTypeImports(example('', 'let e: PopoverOpenChangeEvent;'), types);

		expect(result).toContain(
			`<script lang="ts">\n\timport type { PopoverOpenChangeEvent } from '@tosic/uikit-svelte/popover';`
		);
	});

	test('leaves examples that do not use the type, or already import it, as they are', () => {
		const unused = example(
			`\timport { Popover } from '@tosic/uikit-svelte/popover';`,
			'let a = 1;'
		);
		const imported = example(
			`\timport { type PopoverOpenChangeEvent } from '@tosic/uikit-svelte/popover';`,
			'let e: PopoverOpenChangeEvent;'
		);

		expect(restoreTypeImports(unused, types)).toBe(unused);
		expect(restoreTypeImports(imported, types)).toBe(imported);
	});
});

describe('appendLocalComponents', () => {
	const example = (imports: string) =>
		`\`\`\`svelte\n<script lang="ts">\n${imports}\n</script>\n\n<Helper />\n\`\`\``;

	test('adds the source of a component imported from beside the stories after the example', () => {
		const before = example(`\timport Helper from './Helper.svelte';`);
		const read = (specifier: string) => `<!-- ${specifier} -->\n<button>Go</button>\n`;

		expect(appendLocalComponents(before, read)).toBe(
			`${before}\n\n\`Helper.svelte\`:\n\n\`\`\`svelte\n<!-- ./Helper.svelte -->\n<button>Go</button>\n\`\`\``
		);
	});

	test('leaves an example that imports only from packages', () => {
		const before = example(`\timport { Popover } from '@tosic/uikit-svelte/popover';`);

		expect(appendLocalComponents(before, () => 'unused')).toBe(before);
	});
});
