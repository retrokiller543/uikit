// The shell of the AppShell test hosts, apart from the browser fixtures so the server can render them.
import { defineAppShell } from '../components/app-shell/defineAppShell.js';
import type { AppShellLayout, AppShellLayouts } from '../components/app-shell/types.js';

/** The shell of the test host: a header, a sidebar that opens, an aside with areas and a footer. */
export const Shell = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		sidebar: { edges: ['start', 'top'], openable: true, defaultOpen: true },
		aside: { edges: ['end', 'start'], areas: ['tools', 'notes'] },
		footer: { edges: ['bottom'] }
	},
	modes: ['wide', 'narrow'],
	responsive: { initial: 'narrow', queries: { wide: '(min-width: 600px)' } }
});

/** The layouts of the host's shell. */
export type HostLayouts = AppShellLayouts<typeof Shell.definition>;

/** A layout with the header, a 100px sidebar, an 80px aside and a 30px footer. */
export const wide: AppShellLayout<'header' | 'sidebar' | 'aside' | 'footer'> = [
	{ region: 'header', edge: 'top', size: '40px' },
	{ region: 'sidebar', edge: 'start', size: '100px' },
	{ region: 'aside', edge: 'end', size: '80px' },
	{ region: 'footer', edge: 'bottom', size: '30px' }
];

/** A layout with only the sidebar, 50px tall on the top edge. */
export const narrow: HostLayouts['narrow'] = [{ region: 'sidebar', edge: 'top', size: '50px' }];

/** Layouts with {@link wide} in both modes, or the ones given. */
export const layoutsOf = (
	narrowLayout: HostLayouts['narrow'] = wide,
	wideLayout: HostLayouts['wide'] = wide
): HostLayouts => ({ wide: wideLayout, narrow: narrowLayout });

/** A shell with a required region and a required area, and no modes, for the error hosts. */
export const Strict = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'], required: true },
		aside: { edges: ['end', 'start'], areas: ['tools', 'notes'], requiredAreas: ['tools'] },
		sidebar: { edges: ['start'], openable: true }
	}
});

/** A layout of {@link Strict} with each region docked. */
export const strictLayouts: AppShellLayouts<typeof Strict.definition> = {
	default: [
		{ region: 'header', edge: 'top' },
		{ region: 'aside', edge: 'end' },
		{ region: 'sidebar', edge: 'start', presentation: 'collapsible' }
	]
};

/** A shell with two modes and no `responsive`, so its Root needs a `mode`. */
export const Moded = defineAppShell({
	main: 'content',
	regions: { content: {} },
	modes: ['a', 'b']
});

/** A shell with a region that does not open and one that does, with an area, for the open controls. */
export const Controls = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		panel: { edges: ['start'], areas: ['tools'], openable: true, defaultOpen: true }
	}
});

/** A shell whose navigation opens and may be docked on any edge, for the drawer tests. */
export const Drawers = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		nav: { edges: ['start', 'end', 'top', 'bottom'], openable: true }
	}
});

/** A shell whose tools may go on any edge and whose panel opens, for the move tests. */
export const Moves = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		tools: { edges: ['start', 'end', 'top', 'bottom'] },
		panel: { edges: ['end', 'start'], openable: true, defaultOpen: true }
	}
});

/** The layouts of the move host's shell. */
export type MovesLayouts = AppShellLayouts<typeof Moves.definition>;

/** The header 40px tall, the tools 100px wide at the start and the panel 80px wide at the end. */
export const movesLayouts: MovesLayouts = {
	default: [
		{ region: 'header', edge: 'top', size: '40px' },
		{ region: 'tools', edge: 'start', size: '100px' },
		{ region: 'panel', edge: 'end', size: '80px' }
	]
};
