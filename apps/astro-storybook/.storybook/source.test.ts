import { expect, test } from 'vitest';
import { importFromPackage } from './source.ts';

const snippet = "---\nimport Badge from './Badge.astro';\n---\n<Badge>\n  Draft\n</Badge>";

test('a snippet imports a component of the kit from its subpath', () => {
	const code = importFromPackage(snippet, '/kit/src/components/badge/Badge.astro');

	expect(code).toBe(
		"---\nimport { Badge } from '@tosic/uikit-astro/badge';\n---\n<Badge>\n  Draft\n</Badge>"
	);
});

test('a snippet of anything else stays as it is', () => {
	expect(importFromPackage(snippet, '/app/src/Badge.astro')).toBe(snippet);
	expect(importFromPackage(snippet)).toBe(snippet);
});
