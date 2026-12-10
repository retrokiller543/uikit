import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { TagProps } from './types.js';

const children = (() => undefined) as unknown as Snippet;

test('a removable tag needs onremove and removeLabel together', () => {
	const plain = { children } satisfies TagProps;
	const removable = {
		children,
		onremove: () => {},
		removeLabel: 'Remove Groceries'
	} satisfies TagProps;

	// @ts-expect-error The remove button needs a name.
	({ children, onremove: () => {} }) satisfies TagProps;
	// @ts-expect-error A label without a remove handler names nothing.
	({ children, removeLabel: 'Remove' }) satisfies TagProps;
	// @ts-expect-error The tag's content is required.
	({}) satisfies TagProps;

	expect(plain.children).toBe(children);
	expect(removable.removeLabel).toBe('Remove Groceries');
});

test('the variant is one of the tones and native span attributes pass through', () => {
	const props = { children, variant: 'danger', title: 'Overdue', class: 'x' } satisfies TagProps;

	// @ts-expect-error Not a tone.
	({ children, variant: 'loud' }) satisfies TagProps;

	expect(props.variant).toBe('danger');
});
