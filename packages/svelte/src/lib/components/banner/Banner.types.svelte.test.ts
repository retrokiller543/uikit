import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { BannerProps } from './types.js';

test('the title is required and role, live region and name belong to the component', () => {
	const snippet = (() => {}) as unknown as Snippet;
	const valid = {
		title: snippet,
		children: snippet,
		actions: snippet,
		icon: snippet,
		variant: 'warning',
		announcement: 'polite',
		id: 'banner'
	} satisfies BannerProps;

	({ title: 'Heading', children: snippet, headingLevel: 6 }) satisfies BannerProps;
	// @ts-expect-error There is no h1 title level.
	({ title: 'Heading', children: snippet, headingLevel: 1 }) satisfies BannerProps;
	// @ts-expect-error The title is required.
	({ children: snippet }) satisfies BannerProps;
	// @ts-expect-error The role is derived from announcement.
	({ title: snippet, children: snippet, role: 'alert' }) satisfies BannerProps;
	// @ts-expect-error The live-region politeness is derived from announcement.
	({ title: snippet, children: snippet, 'aria-live': 'polite' }) satisfies BannerProps;
	// @ts-expect-error The title names an announced banner.
	({ title: snippet, children: snippet, 'aria-labelledby': 'x' }) satisfies BannerProps;

	expect(valid.id).toBe('banner');
});
