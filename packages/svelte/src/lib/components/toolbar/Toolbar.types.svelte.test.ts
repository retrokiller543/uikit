import type { Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import type { ToolbarItem, ToolbarProps, ToolbarSelectEvent } from './types.js';

const items = [
	{ id: 'cut', label: 'Cut' },
	{ id: 'copy', label: 'Copy' }
] as const satisfies readonly ToolbarItem[];

type Props = ToolbarProps<(typeof items)[number]>;

test('accepts items with an accessible name', () => {
	expectTypeOf({ items, 'aria-label': 'Edit' }).toMatchTypeOf<Props>();
	expectTypeOf({
		items,
		'aria-labelledby': 'h',
		orientation: 'vertical' as const
	}).toMatchTypeOf<Props>();
	expect(true).toBe(true);
});

test('rejects a missing name, both names, an unknown orientation and children next to items', () => {
	expectTypeOf({ items }).not.toMatchTypeOf<Props>();
	expectTypeOf({ items, 'aria-label': 'a', 'aria-labelledby': 'b' }).not.toMatchTypeOf<Props>();
	expectTypeOf({ items, 'aria-label': 'a', orientation: 'diagonal' }).not.toMatchTypeOf<Props>();
	expectTypeOf({
		items,
		children: null as unknown as Snippet,
		'aria-label': 'a'
	}).not.toMatchTypeOf<Props>();
	expect(true).toBe(true);
});

test('onselect receives the id type of the items and the click', () => {
	type Event = ToolbarSelectEvent<(typeof items)[number]>;

	expectTypeOf<Event['id']>().toEqualTypeOf<'cut' | 'copy'>();
	expectTypeOf<Event['event']>().toEqualTypeOf<MouseEvent>();
	expect(true).toBe(true);
});
