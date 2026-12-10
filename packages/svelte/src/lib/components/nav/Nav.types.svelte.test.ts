import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { NavGroup, NavItem, NavItemState, NavProps } from './types.js';

type CountedItem = NavItem & { count: number };
type CountedGroup = Omit<NavGroup, 'items'> & { items: CountedItem[] };

const groups: CountedGroup[] = [
	{ id: 'a', label: 'A', items: [{ id: 'x', label: 'X', href: '/x', count: 3 }] }
];

test('data owns the structure, so children cannot be composed', () => {
	const children = (() => undefined) as unknown as Snippet;

	// @ts-expect-error The data source owns the structure.
	({ groups, children, 'aria-label': 'Main' }) satisfies NavProps<typeof groups>;
	// @ts-expect-error Groups are required.
	({ 'aria-label': 'Main' }) satisfies NavProps;
	expect(groups).toHaveLength(1);
});

test('a navigation needs exactly one accessible name', () => {
	const named = { groups, 'aria-labelledby': 'heading' } satisfies NavProps<typeof groups>;

	// @ts-expect-error The landmark needs a name.
	({ groups }) satisfies NavProps<typeof groups>;
	// @ts-expect-error One name, not two.
	({ groups, 'aria-label': 'Main', 'aria-labelledby': 'heading' }) satisfies NavProps<
		typeof groups
	>;
	expect(named['aria-labelledby']).toBe('heading');
});

test('the snippets receive the consumer item type', () => {
	const props = {
		groups,
		'aria-label': 'Main',
		orientation: 'horizontal',
		badge: (() => undefined) as unknown as Snippet<[CountedItem, NavItemState]>
	} satisfies NavProps<typeof groups>;

	({
		groups,
		'aria-label': 'Main',
		// @ts-expect-error The snippet's item must be the groups' item type.
		badge: null as unknown as Snippet<[string, NavItemState]>
	}) satisfies NavProps<typeof groups>;
	// @ts-expect-error Orientation is vertical or horizontal.
	({ groups, 'aria-label': 'Main', orientation: 'diagonal' }) satisfies NavProps<typeof groups>;
	expect(props.orientation).toBe('horizontal');
});
