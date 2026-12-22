/** A side of the shell a region can be docked on. `start` and `end` follow the writing direction. */
export type AppShellEdge = 'top' | 'bottom' | 'start' | 'end';

/**
 * How a docked region is shown: `inline` beside the main region, `collapsible` inline and hidden
 * while closed, `stack` laid over the main region along its edge, `hidden`, `drawer` in a dialog on
 * its edge, or `custom` by the Region's `custom` snippet.
 */
export type AppShellPresentation =
	'inline' | 'collapsible' | 'stack' | 'hidden' | 'drawer' | 'custom';

/** What an AppShell definition says about one region. */
export type AppShellRegionDefinition = {
	/** Edges the region may be docked on. Every region but the main one needs at least one. */
	edges?: readonly AppShellEdge[];
	/** Ids of the areas inside the region. Each one at most once. */
	areas?: readonly string[];
	/** Whether the shell must render this region. @default false */
	required?: boolean;
	/** Ids of the areas the region must render. */
	requiredAreas?: readonly string[];
	/** Whether the region has an open state that triggers and the controller change. @default false */
	openable?: boolean;
	/** Whether the region starts open. @default false */
	defaultOpen?: boolean;
};

/** The schema of an AppShell: its regions and modes. Where the regions are is the layout's business. */
export type AppShellDefinition = {
	/** Id of the region that fills what the docked regions leave. */
	main: string;
	/** The regions by id, the main one included. */
	regions: Record<string, AppShellRegionDefinition>;
	/** Ids of the modes, each with a layout of its own. @default ['default'] */
	modes?: readonly string[];
	/** Picks the mode by media queries. */
	responsive?: {
		/** Mode rendered on the server and during hydration. */
		initial: string;
		/** Media query by mode id. The first one that matches, in key order, picks the mode. */
		queries: Record<string, string>;
	};
};

/** The region ids of a definition. */
export type AppShellRegionId<Definition extends AppShellDefinition> = keyof Definition['regions'] &
	string;

/** The mode ids of a definition: `'default'` when it declares none. */
export type AppShellModeId<Definition extends AppShellDefinition> = Definition extends {
	modes: readonly (infer Mode extends string)[];
}
	? Mode
	: 'default';

/** The area ids of one region of a definition. */
export type AppShellAreaId<
	Definition extends AppShellDefinition,
	Region extends AppShellRegionId<Definition>
> = Definition['regions'][Region] extends { areas: readonly (infer Area extends string)[] }
	? Area
	: never;

/** The ids of the openable regions of a definition. */
export type AppShellOpenableRegionId<Definition extends AppShellDefinition> = {
	[Region in AppShellRegionId<Definition>]: Definition['regions'][Region] extends {
		openable: true;
	}
		? Region
		: never;
}[AppShellRegionId<Definition>];

/** One docked region of a layout. It takes the whole length of its edge that is still free. */
export type AppShellDock<Region extends string = string> = {
	/** Id of the docked region. */
	region: Region;
	/** Edge the region is docked on. */
	edge: AppShellEdge;
	/** A CSS length such as `'16rem'`: the width on `start` and `end`, the height on `top` and `bottom`. Without one the region takes its content's size. */
	size?: string;
	/** How the region is shown. @default 'inline' */
	presentation?: AppShellPresentation;
};

/**
 * Where the regions are in one mode. Order matters: an earlier dock owns the corners it shares with a
 * later one, and on one edge it is the outer one. The main region fills the rest. Plain JSON, safe to
 * store.
 */
export type AppShellLayout<Region extends string = string> = readonly AppShellDock<Region>[];
