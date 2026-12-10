import { expect, expectTypeOf, test } from 'vitest';
import type { ComponentProps, Snippet } from 'svelte';
import Breadcrumbs from './Breadcrumbs.svelte';
import type {
	BreadcrumbItem,
	BreadcrumbItemContext,
	BreadcrumbItemSnippet,
	BreadcrumbsProps,
	BreadcrumbSeparatorContext,
	BreadcrumbSeparatorSnippet
} from './types.js';

const items = [
	{ id: 'home', label: 'Home', href: '/', kind: 'root' as const },
	{ id: 'account', label: 'Account', kind: 'detail' as const }
] as const;
type Item = (typeof items)[number];

const item = null as unknown as BreadcrumbItemSnippet<Item>;
const separator = null as unknown as BreadcrumbSeparatorSnippet<Item>;
const children = null as unknown as Snippet;

test('keeps item unions and literal ids through typed templates', () => {
	expectTypeOf<ComponentProps<typeof Breadcrumbs<typeof items>>>().toEqualTypeOf<
		BreadcrumbsProps<typeof items>
	>();
	expectTypeOf(item).toEqualTypeOf<Snippet<[Item, BreadcrumbItemContext<'home' | 'account'>]>>();
	expectTypeOf(separator).toEqualTypeOf<Snippet<[BreadcrumbSeparatorContext<Item>]>>();
	expectTypeOf({
		items,
		item,
		separator,
		'aria-label': 'Breadcrumb',
		class: 'custom-breadcrumbs'
	}).toMatchTypeOf<BreadcrumbsProps<typeof items>>();
	expect(true).toBe(true);
});

test('items own the structure, so children cannot be composed', () => {
	expectTypeOf({ items, children, 'aria-label': 'Breadcrumb' }).not.toMatchTypeOf<
		BreadcrumbsProps<typeof items>
	>();
	expectTypeOf({ children, 'aria-label': 'Breadcrumb' }).not.toMatchTypeOf<BreadcrumbsProps>();
	expect(true).toBe(true);
});

test('requires exactly one accessible name and correctly typed templates', () => {
	const wrongItem = null as unknown as Snippet<[string, BreadcrumbItemContext]>;
	const wrongSeparator = null as unknown as Snippet<[BreadcrumbItem]>;

	expectTypeOf({ items }).not.toMatchTypeOf<BreadcrumbsProps<typeof items>>();
	expectTypeOf({
		items,
		'aria-label': 'Breadcrumb',
		'aria-labelledby': 'heading'
	}).not.toMatchTypeOf<BreadcrumbsProps<typeof items>>();
	expectTypeOf({ items, item: wrongItem, 'aria-label': 'Breadcrumb' }).not.toMatchTypeOf<
		BreadcrumbsProps<typeof items>
	>();
	expectTypeOf({ items, separator: wrongSeparator, 'aria-label': 'Breadcrumb' }).not.toMatchTypeOf<
		BreadcrumbsProps<typeof items>
	>();
	expect(true).toBe(true);
});
