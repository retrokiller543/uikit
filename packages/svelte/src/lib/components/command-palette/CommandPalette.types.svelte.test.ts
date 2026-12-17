import type { Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import type {
	CommandPaletteItem,
	CommandPaletteProps,
	CommandPaletteSelectEvent
} from './types.js';

const items = [
	{ id: 'a', label: 'A' },
	{ id: 'b', label: 'B', group: 'G' }
] as const satisfies readonly CommandPaletteItem[];

type Props = CommandPaletteProps<(typeof items)[number]>;

test('accepts items with the optional props', () => {
	expectTypeOf({ items }).toMatchTypeOf<Props>();
	expectTypeOf({
		items,
		open: true,
		query: 'a',
		loading: true,
		labels: { title: 'T' }
	}).toMatchTypeOf<Props>();
	expect(true).toBe(true);
});

test('rejects children next to items and an unknown source', () => {
	expectTypeOf({ items, children: null as unknown as Snippet }).not.toMatchTypeOf<Props>();
	expectTypeOf({ items, labels: { unknown: 'x' } }).not.toMatchTypeOf<Props>();
	expectTypeOf<'touch'>().not.toMatchTypeOf<
		CommandPaletteSelectEvent<(typeof items)[number]>['source']
	>();
	expectTypeOf<'keyboard'>().toMatchTypeOf<
		CommandPaletteSelectEvent<(typeof items)[number]>['source']
	>();
	expect(true).toBe(true);
});

test('onselect receives the item type and a union source', () => {
	type Event = CommandPaletteSelectEvent<(typeof items)[number]>;

	expectTypeOf<Event['item']['id']>().toEqualTypeOf<'a' | 'b'>();
	expectTypeOf<Event['source']>().toEqualTypeOf<'keyboard' | 'pointer'>();
	expect(true).toBe(true);
});
