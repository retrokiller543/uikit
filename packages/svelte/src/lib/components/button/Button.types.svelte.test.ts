import { expect, test } from 'vitest';
import type { ActionButtonProps, ButtonProps, LinkButtonProps } from './types.js';

test('the props union accepts actions and links and rejects mixes', () => {
	const action = {
		label: 'Save',
		type: 'submit',
		name: 'intent',
		loading: true
	} satisfies ActionButtonProps;
	const link = { label: 'View', href: '/x', target: '_blank' } satisfies LinkButtonProps;

	// @ts-expect-error Links do not take a button type.
	({ label: 'Invalid', href: '/x', type: 'submit' }) satisfies ButtonProps;
	// @ts-expect-error A link cannot be disabled.
	({ label: 'Invalid', href: '/x', disabled: true }) satisfies ButtonProps;
	// @ts-expect-error A link has no loading state.
	({ label: 'Invalid', href: '/x', loading: true }) satisfies ButtonProps;

	// @ts-expect-error An icon-only button needs a name.
	({ icon: undefined }) satisfies ButtonProps;
	// @ts-expect-error An empty button needs a name.
	({}) satisfies ButtonProps;
	// @ts-expect-error An icon-only link needs a name.
	({ href: '/x' }) satisfies ButtonProps;
	({ 'aria-label': 'Add' }) satisfies ButtonProps;
	({ 'aria-labelledby': 'heading' }) satisfies ButtonProps;
	({ 'aria-label': 'Open', href: '/x' }) satisfies ButtonProps;

	expect(action.type).toBe('submit');
	expect(link.href).toBe('/x');
});
