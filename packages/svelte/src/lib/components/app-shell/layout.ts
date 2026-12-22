import type {
	AppShellDefinition,
	AppShellDock,
	AppShellEdge,
	AppShellLayout,
	AppShellPresentation,
	AppShellRegionId
} from './types.js';
import { isTrackLength } from './length.js';

/** The CSS grid that places the docked regions around the main one. */
export type DockGrid<Region extends string = string> = {
	/** Value of `grid-template-columns`. */
	columns: string;
	/** Value of `grid-template-rows`. */
	rows: string;
	/** Value of `grid-area` for the main region. */
	main: string;
	/** Value of `grid-area` for each docked region. */
	areas: Partial<Record<Region, string>>;
};

const MAIN_TRACK = 'minmax(0, 1fr)';

/** The other edge on the same axis: the one whose content runs the same way. */
export const OPPOSITE = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' } as const;

const PRESENTATIONS: readonly unknown[] = [
	'inline',
	'collapsible',
	'stack',
	'hidden',
	'drawer',
	'custom'
] satisfies AppShellPresentation[];

/** Whether a stored dock has the shape of one, with a size and presentation the shell can use. */
function isDock(dock: unknown): dock is AppShellDock {
	if (typeof dock !== 'object' || dock === null) return false;

	const { region, size, presentation } = dock as Record<string, unknown>;

	return (
		typeof region === 'string' &&
		(size === undefined || isTrackLength(size)) &&
		(presentation === undefined || PRESENTATIONS.includes(presentation))
	);
}

/**
 * The docks of `layout` that the definition allows. Stored layouts outlive the regions they name and
 * may come from a cookie, so docks for an unknown region, for the main region, on an edge the region
 * does not allow, or for a region already docked are left out, and so are docks whose `size` is not
 * one CSS track length or whose `presentation` is not a known one, and `drawer` docks of a region
 * that is not openable, which could never close. A `layout` that is not a list gives no docks.
 */
export function cleanLayout<Definition extends AppShellDefinition>(
	definition: Definition,
	layout: AppShellLayout
): AppShellDock<AppShellRegionId<Definition>>[] {
	const docked = new Set<string>();

	if (!Array.isArray(layout)) return [];

	return layout.filter((dock): dock is AppShellDock<AppShellRegionId<Definition>> => {
		if (!isDock(dock)) return false;

		const { region, edge } = dock;

		if (region === definition.main || docked.has(region)) return false;

		if (!Object.hasOwn(definition.regions, region)) return false;

		if (!definition.regions[region].edges?.includes(edge)) return false;

		if (dock.presentation === 'drawer' && !definition.regions[region].openable) return false;

		docked.add(region);

		return true;
	});
}

/**
 * The grid of a cleaned layout. Every dock given gets a track of its own, so pass only those that
 * take room beside the main region. Each dock spans the lines still free when it docks, which is what
 * gives an earlier dock the corners.
 */
export function dockGrid<Region extends string>(layout: AppShellLayout<Region>): DockGrid<Region> {
	const sizes: Record<AppShellEdge, string[]> = { top: [], bottom: [], start: [], end: [] };

	for (const { edge, size } of layout) sizes[edge].push(size || 'auto');

	const columns = [...sizes.start, MAIN_TRACK, ...[...sizes.end].reverse()];
	const rows = [...sizes.top, MAIN_TRACK, ...[...sizes.bottom].reverse()];
	const free = { top: 1, bottom: rows.length + 1, start: 1, end: columns.length + 1 };
	const gridArea = ({ top, bottom, start, end }: typeof free) =>
		`${top} / ${start} / ${bottom} / ${end}`;

	const areas = layout.map(({ region, edge }) => {
		const next = free[edge] + (edge === 'top' || edge === 'start' ? 1 : -1);
		const area = gridArea({ ...free, [OPPOSITE[edge]]: next });

		free[edge] = next;

		return [region, area] as const;
	});

	return {
		columns: columns.join(' '),
		rows: rows.join(' '),
		main: gridArea(free),
		areas: Object.fromEntries(areas) as DockGrid<Region>['areas']
	};
}

/**
 * The region ids of a cleaned layout and `main` in reading order, as they appear on screen: the top
 * docks from the top down, the start docks, the main region, the end docks and the bottom docks. The
 * first dock of `end` and `bottom` is the outer one, so it reads last.
 */
export function visualOrder<Region extends string, Main extends string>(
	layout: AppShellLayout<Region>,
	main: Main
): (Region | Main)[] {
	const on = (side: AppShellEdge) =>
		layout.filter(({ edge }) => edge === side).map(({ region }) => region);

	return [...on('top'), ...on('start'), main, ...on('end').reverse(), ...on('bottom').reverse()];
}

/**
 * The layout after docking `region` on `edge` at `index` of the list, limited to its bounds. Without
 * an `index` the dock keeps its place; a region that was not docked goes last. The dock keeps its
 * size and presentation. Whether the definition allows the move is for the caller to check.
 */
export function moveDock<Region extends string>(
	layout: AppShellLayout<Region>,
	region: Region,
	edge: AppShellEdge,
	index?: number
): AppShellDock<Region>[] {
	const at = layout.findIndex((dock) => dock.region === region);
	const rest = layout.filter((dock) => dock.region !== region);
	const moved = { ...layout[at], region, edge };
	const place = index ?? (at < 0 ? rest.length : at);

	rest.splice(Math.max(0, Math.min(place, rest.length)), 0, moved);

	return rest;
}

/** The direction content runs on an edge. */
export const orientationOf = (edge: AppShellEdge) =>
	edge === 'top' || edge === 'bottom' ? 'horizontal' : 'vertical';

/**
 * The cleaned `layout` after docking `region` on `edge` at `index`, as {@link moveDock} places it, or
 * undefined when the definition does not allow the move: an unknown region, the main region, or an
 * edge the region does not declare. A move to an edge of the other orientation drops the dock's size,
 * since a width is no height.
 */
export function moveRegion<Region extends string>(
	definition: AppShellDefinition,
	layout: AppShellLayout<Region>,
	region: Region,
	edge: AppShellEdge,
	index?: number
): AppShellDock<Region>[] | undefined {
	if (region === definition.main || !Object.hasOwn(definition.regions, region)) return undefined;

	if (!definition.regions[region].edges?.includes(edge)) return undefined;

	const before = layout.find((dock) => dock.region === region);
	const keepsSize = before && orientationOf(before.edge) === orientationOf(edge);

	return moveDock(layout, region, edge, index).map((dock) => {
		if (dock.region !== region || keepsSize || dock.size === undefined) return dock;

		const { size: _size, ...rest } = dock;

		return rest;
	});
}

/**
 * The cleaned `layout` with `region` shown in `presentation`, or undefined when that is not allowed:
 * the region is not docked, the presentation is not a known one, or it is `drawer` for a region that
 * is not openable.
 */
export function presentRegion<Region extends string>(
	definition: AppShellDefinition,
	layout: AppShellLayout<Region>,
	region: Region,
	presentation: AppShellPresentation
): AppShellDock<Region>[] | undefined {
	const docked = layout.some((dock) => dock.region === region);

	if (!docked || !PRESENTATIONS.includes(presentation)) return undefined;

	if (presentation === 'drawer' && !definition.regions[region]?.openable) return undefined;

	return layout.map((dock) => (dock.region === region ? { ...dock, presentation } : dock));
}

/** Whether two cleaned layouts dock the same regions in the same order, places, sizes and presentations. */
export function sameLayout(a: AppShellLayout, b: AppShellLayout): boolean {
	return (
		a.length === b.length &&
		a.every(
			(dock, index) =>
				dock.region === b[index].region &&
				dock.edge === b[index].edge &&
				dock.size === b[index].size &&
				(dock.presentation ?? 'inline') === (b[index].presentation ?? 'inline')
		)
	);
}
