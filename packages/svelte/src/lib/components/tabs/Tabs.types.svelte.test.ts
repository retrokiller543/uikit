import type { Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import type { TabsCloseEvent, TabsReorderEvent } from './edit-types.js';
import type { TabsChangeEvent, TabsItemState, TabsListProps, TabsProps } from './types.js';

const items = [
	{ id: 'overview', label: 'Overview', balance: 120 },
	{ id: 'activity', label: 'Activity', period: '30d' }
] as const;
type Item = (typeof items)[number];

const panel = null as unknown as Snippet<[Item, TabsItemState]>;
const listProps = { 'aria-label': 'Views' } as const;
const base = { items, listProps, panel };

test('the tab list needs exactly one accessible name', () => {
	const labelled = {
		...base,
		listProps: { 'aria-labelledby': 'heading' }
	} satisfies TabsProps<Item>;

	// @ts-expect-error The list needs a name.
	({ ...base, listProps: {} }) satisfies TabsProps<Item>;
	// @ts-expect-error listProps is required.
	({ items, panel }) satisfies TabsProps<Item>;
	// @ts-expect-error One name, not two.
	({ 'aria-label': 'A', 'aria-labelledby': 'b' }) satisfies TabsListProps;
	// @ts-expect-error Tabs owns the role.
	({ 'aria-label': 'A', role: 'menu' }) satisfies TabsListProps;
	// @ts-expect-error Tabs owns the orientation.
	({ 'aria-label': 'A', 'aria-orientation': 'vertical' }) satisfies TabsListProps;

	expect(labelled.listProps['aria-labelledby']).toBe('heading');
});

test('panel is required and renders the item type', () => {
	type WrongItem = { id: 'settings'; label: string };
	const wrong = null as unknown as Snippet<[WrongItem, TabsItemState]>;

	// @ts-expect-error Every panel needs content.
	({ items, listProps }) satisfies TabsProps<Item>;
	// @ts-expect-error The panel renders these items, not others.
	({ ...base, panel: wrong }) satisfies TabsProps<Item>;
	// @ts-expect-error The data owns the structure.
	({ ...base, children: panel }) satisfies TabsProps<Item>;

	expect(base.items).toHaveLength(2);
});

test('value and defaultValue are exclusive and hold an item id', () => {
	const controlled = { ...base, value: 'overview' } satisfies TabsProps<Item>;
	const initial = { ...base, defaultValue: 'activity' } satisfies TabsProps<Item>;

	// @ts-expect-error Not an item id.
	({ ...base, value: 'settings' }) satisfies TabsProps<Item>;
	// @ts-expect-error Bound or initial, not both.
	({ ...base, value: 'overview', defaultValue: 'activity' }) satisfies TabsProps<Item>;

	expect([controlled.value, initial.defaultValue]).toEqual(['overview', 'activity']);
});

test('onchange receives the items with their own members', () => {
	const props = {
		...base,
		onchange: (event) => {
			expectTypeOf(event).toEqualTypeOf<TabsChangeEvent<Item>>();
			expectTypeOf(event.value).toEqualTypeOf<'overview' | 'activity'>();
			if (event.item.id === 'overview') expectTypeOf(event.item.balance).toEqualTypeOf<120>();
		}
	} satisfies TabsProps<Item>;

	expect(props.onchange).toBeTypeOf('function');
});

test('defaults to string ids', () => {
	expectTypeOf<TabsChangeEvent['value']>().toEqualTypeOf<string>();
	expectTypeOf<TabsProps['value']>().toEqualTypeOf<string | undefined>();
	expect(true).toBe(true);
});

test('onclose is required once an item is closable', () => {
	const closable = [
		{ id: 'a', label: 'A', closable: true, saved: false },
		{ id: 'b', label: 'B' }
	] as const;
	type Closable = (typeof closable)[number];
	const closablePanel = null as unknown as Snippet<[Closable, TabsItemState]>;
	const props = { items: closable, listProps, panel: closablePanel };

	const handled = {
		...props,
		onclose: (event) => {
			expectTypeOf(event).toEqualTypeOf<TabsCloseEvent<Closable>>();
			expectTypeOf(event.value).toEqualTypeOf<'a' | 'b'>();
			expectTypeOf(event.beforeItem).toExtend<Closable | undefined>();
			expectTypeOf(event.item).toExtend<Closable>();
			event.preventDefault();
		}
	} satisfies TabsProps<Closable>;

	// @ts-expect-error A closable item needs a handler that removes it.
	props satisfies TabsProps<Closable>;
	// Items that are not closable need none.
	base satisfies TabsProps<Item>;
	({ ...base, onclose: () => {} }) satisfies TabsProps<Item>;

	expect(handled.onclose).toBeTypeOf('function');
});

test('onreorder is required once reorderable is set', () => {
	const reordering = {
		...base,
		reorderable: { pointer: 'handle', autoScroll: false },
		onreorder: (event) => {
			expectTypeOf(event).toEqualTypeOf<TabsReorderEvent<Item>>();
			expectTypeOf(event.item).toEqualTypeOf<Item>();

			return Promise.resolve();
		},
		onreordererror: (error, event) => {
			expectTypeOf(error).toBeUnknown();
			expectTypeOf(event.toIndex).toBeNumber();
		}
	} satisfies TabsProps<Item>;

	({ ...base, reorderable: true, onreorder: () => {} }) satisfies TabsProps<Item>;
	// @ts-expect-error Reordering needs a handler that applies the move.
	({ ...base, reorderable: true }) satisfies TabsProps<Item>;
	// @ts-expect-error A handler without reordering would never run.
	({ ...base, onreorder: () => {} }) satisfies TabsProps<Item>;
	// @ts-expect-error The pointer mode is a handle or the whole tab.
	({ ...base, reorderable: { pointer: 'grip' }, onreorder: () => {} }) satisfies TabsProps<Item>;

	expect(reordering.reorderable.pointer).toBe('handle');
});
