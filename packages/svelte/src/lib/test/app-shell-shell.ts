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

/** Layouts with {@link wide} in both modes, or `narrow` given. */
export const layoutsOf = (
	narrow: HostLayouts['narrow'] = wide,
	wideLayout: HostLayouts['wide'] = wide
): HostLayouts => ({ wide: wideLayout, narrow });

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

/** A shell with a region that does not open and one that does, with an area, for the open controls. */
export const Controls = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		panel: { edges: ['start'], areas: ['tools'], openable: true, defaultOpen: true }
	}
});
