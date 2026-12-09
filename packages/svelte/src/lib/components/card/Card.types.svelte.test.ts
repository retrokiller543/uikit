import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { CardProps } from './types.js';

test('content modes and the link are exclusive', () => {
	const snippet = (() => {}) as unknown as Snippet;
	const focused = { body: snippet, header: snippet } satisfies CardProps;
	const composed = { children: snippet } satisfies CardProps;
	const linked = {
		body: snippet,
		href: '/x',
		label: snippet,
		actions: snippet
	} satisfies CardProps;

	// @ts-expect-error Body and children are exclusive authoring modes.
	({ body: snippet, children: snippet }) satisfies CardProps;
	// @ts-expect-error Composed content has no header snippet.
	({ children: snippet, header: snippet }) satisfies CardProps;
	// @ts-expect-error Content is required.
	({}) satisfies CardProps;
	// @ts-expect-error A link needs a label.
	({ body: snippet, href: '/x' }) satisfies CardProps;
	// @ts-expect-error Actions only exist on a linked card.
	({ body: snippet, actions: snippet }) satisfies CardProps;

	expect([focused, composed, linked]).toHaveLength(3);
});
