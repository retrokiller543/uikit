import { describe, expect, test } from 'vitest';
import {
	cleanLayout,
	dockGrid,
	moveDock,
	moveRegion,
	presentRegion,
	sameLayout,
	visualOrder
} from './layout.js';
import type { AppShellDefinition, AppShellDock } from './types.js';

const definition = {
	main: 'content',
	regions: {
		content: { edges: ['top'] },
		header: { edges: ['top'] },
		footer: { edges: ['bottom'] },
		nav: { edges: ['start', 'top'], openable: true },
		aside: { edges: ['end', 'start'] },
		loose: {}
	}
} as const satisfies AppShellDefinition;

const header: AppShellDock = { region: 'header', edge: 'top', size: '3rem' };
const footer: AppShellDock = { region: 'footer', edge: 'bottom' };
const nav: AppShellDock = { region: 'nav', edge: 'start', size: '16rem' };
const aside: AppShellDock = { region: 'aside', edge: 'end' };

const MAIN = 'minmax(0, 1fr)';

describe('cleanLayout', () => {
	const cleaned = (...docks: AppShellDock[]) => cleanLayout(definition, docks);

	test('keeps allowed docks in order with their settings', () => {
		const docks: AppShellDock[] = [{ ...nav, presentation: 'drawer' }, header, aside, footer];

		expect(cleaned(...docks)).toEqual(docks);
	});

	test.each<[string, AppShellDock]>([
		['an unknown region', { region: 'gone', edge: 'top' }],
		['an inherited object key', { region: 'toString', edge: 'top' }],
		['the main region', { region: 'content', edge: 'top' }],
		['an edge the region does not allow', { region: 'header', edge: 'start' }],
		['a region without edges', { region: 'loose', edge: 'top' }],
		['a drawer of a region that is not openable', { ...aside, presentation: 'drawer' }]
	])('drops a dock for %s', (_, bad) => {
		expect(cleaned(bad, footer)).toEqual([footer]);
	});

	test('drops a later dock for a region already docked', () => {
		expect(cleaned(nav, header, { region: 'nav', edge: 'top' })).toEqual([nav, header]);
	});

	test('a dropped dock does not count as docking its region', () => {
		expect(cleaned({ region: 'nav', edge: 'end' }, nav)).toEqual([nav]);
	});

	test.each<[string, unknown]>([
		['a size that is not a CSS length', { ...nav, size: '16rem; color: red' }],
		['a size that is a number', { ...nav, size: 240 }],
		['an unknown presentation', { ...nav, presentation: 'popup' }],
		['no region', { edge: 'start' }],
		['a value that is not a dock', 'nav'],
		['null', null]
	])('drops a stored dock with %s', (_, bad) => {
		expect(cleaned(bad as AppShellDock, footer)).toEqual([footer]);
	});

	test('a stored layout that is not a list gives no docks', () => {
		expect(cleanLayout(definition, { nav } as unknown as AppShellDock[])).toEqual([]);
	});
});

describe('dockGrid and visualOrder', () => {
	const rail: AppShellDock = { region: 'aside', edge: 'start', size: '4rem' };

	test.each([
		{
			name: 'no docks',
			layout: [],
			columns: MAIN,
			rows: MAIN,
			main: '1 / 1 / 2 / 2',
			areas: {},
			order: ['content']
		},
		{
			name: 'one dock per edge',
			layout: [header, footer, nav, aside],
			columns: `16rem ${MAIN} auto`,
			rows: `3rem ${MAIN} auto`,
			main: '2 / 2 / 3 / 3',
			areas: {
				header: '1 / 1 / 2 / 4',
				footer: '3 / 1 / 4 / 4',
				nav: '2 / 1 / 3 / 2',
				aside: '2 / 3 / 3 / 4'
			},
			order: ['header', 'nav', 'content', 'aside', 'footer']
		},
		{
			name: 'two docks on the start edge',
			layout: [rail, nav],
			columns: `4rem 16rem ${MAIN}`,
			rows: MAIN,
			main: '1 / 3 / 2 / 4',
			areas: { aside: '1 / 1 / 2 / 2', nav: '1 / 2 / 2 / 3' },
			order: ['aside', 'nav', 'content']
		},
		{
			name: 'two docks on the end edge, the first outermost',
			layout: [aside, { ...nav, edge: 'end' } as const],
			columns: `${MAIN} 16rem auto`,
			rows: MAIN,
			main: '1 / 1 / 2 / 2',
			areas: { aside: '1 / 3 / 2 / 4', nav: '1 / 2 / 2 / 3' },
			order: ['content', 'nav', 'aside']
		},
		{
			name: 'two docks on the bottom edge, the first outermost',
			layout: [footer, { region: 'nav', edge: 'bottom', size: '2rem' } as const],
			columns: MAIN,
			rows: `${MAIN} 2rem auto`,
			main: '1 / 1 / 2 / 2',
			areas: { footer: '3 / 1 / 4 / 2', nav: '2 / 1 / 3 / 2' },
			order: ['content', 'nav', 'footer']
		},
		{
			name: 'a header before the sidebars owns the corners',
			layout: [header, nav, aside],
			columns: `16rem ${MAIN} auto`,
			rows: `3rem ${MAIN}`,
			main: '2 / 2 / 3 / 3',
			areas: { header: '1 / 1 / 2 / 4', nav: '2 / 1 / 3 / 2', aside: '2 / 3 / 3 / 4' },
			order: ['header', 'nav', 'content', 'aside']
		},
		{
			name: 'sidebars before a header own the corners',
			layout: [nav, aside, header],
			columns: `16rem ${MAIN} auto`,
			rows: `3rem ${MAIN}`,
			main: '2 / 2 / 3 / 3',
			areas: { nav: '1 / 1 / 3 / 2', aside: '1 / 3 / 3 / 4', header: '1 / 2 / 2 / 3' },
			order: ['header', 'nav', 'content', 'aside']
		}
	])('$name', ({ layout, columns, rows, main, areas, order }) => {
		expect(dockGrid(layout)).toEqual({ columns, rows, main, areas });
		expect(visualOrder(layout, 'content')).toEqual(order);
	});

	test('an empty size is no size', () => {
		expect(dockGrid([{ ...nav, size: '' }]).columns).toBe(`auto ${MAIN}`);
	});
});

describe('moveDock', () => {
	const layout: AppShellDock[] = [header, { ...nav, presentation: 'collapsible' }, aside];
	const movedNav: AppShellDock = { ...nav, edge: 'top', presentation: 'collapsible' };

	test('moves to another edge and index, keeping size and presentation', () => {
		expect(moveDock(layout, 'nav', 'top', 0)).toEqual([movedNav, header, aside]);
		expect(moveDock(layout, 'nav', 'top', 2)).toEqual([header, aside, movedNav]);
	});

	test('keeps its place without an index', () => {
		expect(moveDock(layout, 'nav', 'top')).toEqual([header, movedNav, aside]);
	});

	test('limits the index to the list', () => {
		expect(moveDock(layout, 'nav', 'top', -3)).toEqual([movedNav, header, aside]);
		expect(moveDock(layout, 'nav', 'top', 9)).toEqual([header, aside, movedNav]);
	});

	test('docks a region that was not docked, last or at the index', () => {
		const added: AppShellDock = { region: 'footer', edge: 'bottom' };

		expect(moveDock([header, nav], 'footer', 'bottom')).toEqual([header, nav, added]);
		expect(moveDock([header, nav], 'footer', 'bottom', 1)).toEqual([header, added, nav]);
	});

	test('leaves the given layout as it was', () => {
		const before = structuredClone(layout);

		moveDock(layout, 'nav', 'top', 0);

		expect(layout).toEqual(before);
	});
});

describe('moveRegion', () => {
	test('refuses an unknown region, the main region and an edge the region does not allow', () => {
		expect(moveRegion(definition, [nav], 'missing', 'top')).toBeUndefined();
		expect(moveRegion(definition, [nav], 'content', 'top')).toBeUndefined();
		expect(moveRegion(definition, [nav], 'nav', 'end')).toBeUndefined();
	});

	test('keeps the size along the same orientation and drops it across', () => {
		const sized: AppShellDock = { ...aside, size: '10rem' };

		expect(moveRegion(definition, [sized], 'aside', 'start')).toEqual([
			{ ...sized, edge: 'start' }
		]);
		expect(moveRegion(definition, [header, nav], 'nav', 'top', 0)).toEqual([
			{ region: 'nav', edge: 'top' },
			header
		]);
	});
});

describe('presentRegion', () => {
	test('changes the presentation of a docked region', () => {
		expect(presentRegion(definition, [header, nav], 'nav', 'drawer')).toEqual([
			header,
			{ ...nav, presentation: 'drawer' }
		]);
	});

	test('refuses a region that is not docked, an unknown presentation and a drawer that cannot open', () => {
		expect(presentRegion(definition, [header], 'nav', 'stack')).toBeUndefined();
		// A stored or untyped value may name no presentation.
		expect(presentRegion(definition, [nav], 'nav', 'floating' as never)).toBeUndefined();
		expect(presentRegion(definition, [header], 'header', 'drawer')).toBeUndefined();
	});
});

test('sameLayout compares the docks in order, with inline as the default presentation', () => {
	expect(sameLayout([header, nav], [header, { ...nav, presentation: 'inline' }])).toBe(true);
	expect(sameLayout([header, nav], [nav, header])).toBe(false);
	expect(sameLayout([header, nav], [header, { ...nav, size: '10rem' }])).toBe(false);
	expect(sameLayout([header], [header, nav])).toBe(false);
});
