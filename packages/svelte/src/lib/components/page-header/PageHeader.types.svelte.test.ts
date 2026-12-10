import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { PageHeaderProps } from './types.js';

const snippet = (() => undefined) as unknown as Snippet;

test('only the title is required, and native header attributes pass through', () => {
	const props = {
		title: snippet,
		breadcrumbs: snippet,
		eyebrow: snippet,
		description: snippet,
		metadata: snippet,
		actions: snippet,
		class: 'page',
		id: 'header'
	} satisfies PageHeaderProps;

	// @ts-expect-error The title is required.
	({ actions: snippet }) satisfies PageHeaderProps;
	// @ts-expect-error The title is a snippet, not the native tooltip text.
	({ title: 'Accounts' }) satisfies PageHeaderProps;
	// @ts-expect-error The header has no children: its parts are named snippets.
	({ title: snippet, children: snippet }) satisfies PageHeaderProps;

	expect(props.title).toBe(snippet);
});
