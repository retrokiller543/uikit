import { describe, expect, test } from 'vitest';
import {
	cleanStorybookPage,
	examplesOnly,
	inlineOtherStories,
	parseStoryImports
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
