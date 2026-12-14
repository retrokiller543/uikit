import { describe, expect, test } from 'vitest';
import { componentComment } from './svelte.ts';

describe('componentComment', () => {
	const source = (tag: string) => `<!--
	@component
	Draws a rule.

	${tag}
	\`\`\`svelte
	<Rule />
	\`\`\`
-->`;

	test('labels a titled example with its title', () => {
		expect(componentComment(source('@example Links driven by the router'))).toBe(
			'Draws a rule.\n\n**Example: Links driven by the router**\n\n```svelte\n<Rule />\n```'
		);
	});

	test('labels a bare example without a title', () => {
		expect(componentComment(source('@example'))).toBe(
			'Draws a rule.\n\n**Example**\n\n```svelte\n<Rule />\n```'
		);
	});
});
