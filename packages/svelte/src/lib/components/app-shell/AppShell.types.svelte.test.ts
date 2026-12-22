import type { ComponentProps, Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import { defineAppShell } from './defineAppShell.js';
import type { AppShellMainState, AppShellRegionState } from './types.js';

const Shell = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		sidebar: { edges: ['start'], areas: ['nav', 'tools'], openable: true }
	},
	modes: ['wide', 'narrow'],
	responsive: { initial: 'narrow', queries: { wide: '(min-width: 60rem)' } }
});
const Plain = defineAppShell({
	main: 'content',
	regions: { content: {}, bar: { edges: ['top'] } }
});
const Moded = defineAppShell({ main: 'content', regions: { content: {} }, modes: ['a', 'b'] });

type Root = ComponentProps<typeof Shell.Root>;
type Region = ComponentProps<typeof Shell.Region>;
type Area = ComponentProps<typeof Shell.Area>;
type Trigger = ComponentProps<typeof Shell.Trigger>;
type Controller = ReturnType<typeof Shell.use>;
const children = null as unknown as Snippet;

test('modes and layouts are typed by the definition', () => {
	expectTypeOf<Controller['mode']>().toEqualTypeOf<'wide' | 'narrow'>();
	expectTypeOf<keyof Root['layouts']>().toEqualTypeOf<'wide' | 'narrow'>();
	expectTypeOf<Root['layouts']['wide'][number]['region']>().toEqualTypeOf<'header' | 'sidebar'>();
	expectTypeOf<Root['mode']>().toEqualTypeOf<'wide' | 'narrow' | undefined>();
	expectTypeOf<ComponentProps<typeof Plain.Root>['mode']>().toEqualTypeOf<'default' | undefined>();
	expectTypeOf<keyof ComponentProps<typeof Plain.Root>['layouts']>().toEqualTypeOf<'default'>();
	expectTypeOf({ children, layouts: { a: [], b: [] } }).not.toExtend<
		ComponentProps<typeof Moded.Root>
	>();
	expectTypeOf({ children, layouts: { a: [], b: [] }, mode: 'a' as const }).toExtend<
		ComponentProps<typeof Moded.Root>
	>();
	expectTypeOf({
		children,
		layouts: { wide: [{ region: 'content', edge: 'top' }], narrow: [] }
	}).not.toExtend<Root>();
	expect(true).toBe(true);
});

test('regions take their own ids, and only docked regions take edge snippets', () => {
	const edge = null as unknown as Snippet<[AppShellRegionState<'wide' | 'narrow'>]>;
	const main = null as unknown as Snippet<[AppShellMainState<'wide' | 'narrow'>]>;

	expectTypeOf({ id: 'header' as const, top: edge }).toExtend<Region>();
	expectTypeOf({ id: 'content' as const, children: main }).toExtend<Region>();
	expectTypeOf({ id: 'content' as const, children }).toExtend<Region>();
	expectTypeOf({ id: 'content' as const, top: edge, children: main }).not.toExtend<Region>();
	expectTypeOf({ id: 'content' as const }).not.toExtend<Region>();
	expectTypeOf({ id: 'footer' as const, top: edge }).not.toExtend<Region>();
	expectTypeOf({ id: 'header' as const, as: 'span' as const, top: edge }).not.toExtend<Region>();
	expect(true).toBe(true);
});

test('areas take the ids their region declares', () => {
	expectTypeOf({ region: 'sidebar' as const, id: 'nav' as const, children }).toExtend<Area>();
	expectTypeOf({ region: 'sidebar' as const, id: 'menu' as const, children }).not.toExtend<Area>();
	expectTypeOf({ region: 'header' as const, id: 'nav' as const, children }).not.toExtend<Area>();
	expectTypeOf({
		region: 'sidebar' as const,
		id: 'tools' as const,
		children,
		presentation: { narrow: 'hidden' as const }
	}).toExtend<Area>();
	expectTypeOf({
		region: 'sidebar' as const,
		id: 'tools' as const,
		children,
		presentation: { tiny: 'hidden' as const }
	}).not.toExtend<Area>();
	expect(true).toBe(true);
});

test('triggers and the controller take only openable regions', () => {
	expectTypeOf<Trigger['for']>().toEqualTypeOf<'sidebar'>();
	expectTypeOf<Trigger['modes']>().toEqualTypeOf<readonly ('wide' | 'narrow')[] | undefined>();
	expectTypeOf<Parameters<Controller['open']>[0]>().toEqualTypeOf<'sidebar'>();
	expectTypeOf<Parameters<Controller['isOpen']>[0]>().toEqualTypeOf<'sidebar'>();
	expectTypeOf<
		Parameters<NonNullable<Root['onopenchange']>>[0]['region']
	>().toEqualTypeOf<'sidebar'>();
	expect(true).toBe(true);
});
