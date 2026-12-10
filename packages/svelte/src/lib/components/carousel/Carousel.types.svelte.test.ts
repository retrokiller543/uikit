import type { Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import type { CarouselItem, CarouselProps } from './types.js';

const items = [
	{ id: 'front', src: '/front.webp', alt: 'Front view' },
	{ id: 'back', src: '/back.webp', alt: 'Back view' }
] as const satisfies readonly CarouselItem[];

type Props = CarouselProps<(typeof items)[number]>;

test('accepts a value or a defaultValue with an accessible name', () => {
	expectTypeOf({ items, value: 'front' as const, 'aria-label': 'Gallery' }).toMatchTypeOf<Props>();
	expectTypeOf({
		items,
		defaultValue: 'back' as const,
		'aria-labelledby': 'h'
	}).toMatchTypeOf<Props>();
	expect(true).toBe(true);
});

test('rejects a missing name, both names, both selections and unknown ids', () => {
	expectTypeOf({ items }).not.toMatchTypeOf<Props>();
	expectTypeOf({ items, 'aria-label': 'a', 'aria-labelledby': 'b' }).not.toMatchTypeOf<Props>();
	expectTypeOf({
		items,
		value: 'front' as const,
		defaultValue: 'back' as const,
		'aria-label': 'Gallery'
	}).not.toMatchTypeOf<Props>();
	expectTypeOf({ items, value: 'side', 'aria-label': 'Gallery' }).not.toMatchTypeOf<Props>();
	expect(true).toBe(true);
});

test('rejects children next to items', () => {
	expectTypeOf({
		items,
		children: null as unknown as Snippet,
		'aria-label': 'Gallery'
	}).not.toMatchTypeOf<Props>();
	expect(true).toBe(true);
});
