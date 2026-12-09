import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { CalloutProps } from './types.js';

test('the role and live-region attributes belong to announcement', () => {
	const children = (() => {}) as unknown as Snippet;
	const valid = {
		children,
		variant: 'warning',
		announcement: 'polite',
		id: 'note',
		'data-account': 'checking'
	} satisfies CalloutProps;

	// @ts-expect-error The role is derived from announcement.
	({ children, role: 'alert' }) satisfies CalloutProps;
	// @ts-expect-error The live-region politeness is derived from announcement.
	({ children, 'aria-live': 'polite' }) satisfies CalloutProps;
	// @ts-expect-error A role-less div must not be named.
	({ children, 'aria-label': 'Balance update' }) satisfies CalloutProps;
	// @ts-expect-error A role-less div must not be named.
	({ children, 'aria-labelledby': 'heading' }) satisfies CalloutProps;
	// @ts-expect-error The message is required.
	({}) satisfies CalloutProps;
	// @ts-expect-error Unknown announcements are rejected.
	({ children, announcement: 'loud' }) satisfies CalloutProps;

	expect(valid.id).toBe('note');
});
