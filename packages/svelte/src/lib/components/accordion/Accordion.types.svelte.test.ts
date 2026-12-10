import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { AccordionProps } from './types.js';

type Section = { badge: number };
const items = [
	{ value: 'a', label: 'A', content: 'Panel', data: { badge: 1 } },
	{ value: 'b', label: 'B', data: { badge: 2 } }
] satisfies { value: string; label: string; content?: string; data: Section }[];

test('the selection shape follows multiple', () => {
	const single = { items, value: 'a', collapsible: true } satisfies AccordionProps<string, Section>;
	const multiple = {
		items,
		multiple: true,
		defaultValue: ['a']
	} satisfies AccordionProps<string, Section>;

	// @ts-expect-error A single accordion has one open section.
	({ items, value: ['a'] }) satisfies AccordionProps;
	// @ts-expect-error A multiple accordion holds a list.
	({ items, multiple: true, value: 'a' }) satisfies AccordionProps;
	// @ts-expect-error Only a single accordion can be collapsible.
	({ items, multiple: true, collapsible: true }) satisfies AccordionProps;
	// @ts-expect-error A bound accordion cannot also set an initial value.
	({ items, value: 'a', defaultValue: 'a' }) satisfies AccordionProps;
	// @ts-expect-error The heading level is 1 to 6.
	({ items, headingLevel: 7 }) satisfies AccordionProps;

	expect(single.value).toBe('a');
	expect(multiple.defaultValue).toEqual(['a']);
});

test('items own the structure, so children cannot be composed', () => {
	const children = (() => undefined) as unknown as Snippet;

	// @ts-expect-error The data source owns the structure.
	({ items, children }) satisfies AccordionProps;
	// @ts-expect-error Items are required.
	({}) satisfies AccordionProps;

	expect(items).toHaveLength(2);
});

test('item data reaches the callback', () => {
	const props = {
		items,
		onvaluechange: ({ item }) => item.data?.badge.toFixed()
	} satisfies AccordionProps<string, Section>;

	expect(props.items).toHaveLength(2);
});
