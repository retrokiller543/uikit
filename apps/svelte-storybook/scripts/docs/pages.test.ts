import { describe, expect, test } from 'vitest';
import { cleanStorybookPage, parseStoryImports } from './stories.ts';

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
