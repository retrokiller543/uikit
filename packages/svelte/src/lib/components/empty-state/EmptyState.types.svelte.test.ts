import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { EmptyStateProps } from './types.js';

test('the title is a string or a snippet and the heading level starts at 2', () => {
	const snippet = (() => {}) as unknown as Snippet;
	const text = { title: 'No transactions yet', headingLevel: 3 } satisfies EmptyStateProps;
	const custom = { title: snippet, description: snippet } satisfies EmptyStateProps;

	// @ts-expect-error The title is required.
	({}) satisfies EmptyStateProps;
	// @ts-expect-error There is no h1 title level.
	({ title: 'No transactions yet', headingLevel: 1 }) satisfies EmptyStateProps;

	expect(text.headingLevel).toBe(3);
	expect(custom.title).toBe(snippet);
});
