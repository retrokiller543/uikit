import type { Component, Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';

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

/** The region ids of a definition that can be docked: every one but the main region. */
export type AppShellDockedRegionId<Definition extends AppShellDefinition> = Exclude<
	AppShellRegionId<Definition>,
	Definition['main']
>;

/** One layout per mode of a definition, by mode id. Plain JSON, safe to store. */
export type AppShellLayouts<Definition extends AppShellDefinition> = {
	[Mode in AppShellModeId<Definition>]: AppShellLayout<AppShellDockedRegionId<Definition>>;
};

/** The direction a region's content runs on its edge: `horizontal` on `top` and `bottom`. */
export type AppShellOrientation = 'horizontal' | 'vertical';

/**
 * What opened or closed a region: a Trigger, the controller or a Region's or Area's `custom` controls,
 * or for a drawer Escape, a click outside it, a close the browser started (such as a
 * `<form method="dialog">`) or a navigation.
 */
export type AppShellOpenChangeSource =
	'trigger' | 'controller' | 'escape' | 'outside' | 'native' | 'navigation';

/** Payload of Root's `onopenchange`. */
export type AppShellOpenChange<Definition extends AppShellDefinition> = {
	/** The region that opened or closed. */
	region: AppShellOpenableRegionId<Definition>;
	/** Its new state. */
	open: boolean;
	/** What changed it. */
	source: AppShellOpenChangeSource;
};

/** Opens and closes the region it belongs to. */
export type AppShellOpenControls = {
	/** Whether the region is open. Always true for a region that is not openable. */
	readonly open: boolean;
	/** Opens the region. Does nothing for a region that is not openable. */
	openRegion(): void;
	/** Closes the region. Does nothing for a region that is not openable. */
	closeRegion(): void;
	/** Opens the region when it is closed and closes it when it is open. */
	toggle(): void;
};

/** What a docked region's `children` and edge snippets receive. */
export type AppShellRegionState<Mode extends string = string> = {
	/** The edge the region is docked on. */
	edge: AppShellEdge;
	/** The direction its content runs: `horizontal` on `top` and `bottom`, `vertical` on `start` and `end`. */
	orientation: AppShellOrientation;
	/** How the region is shown. */
	presentation: AppShellPresentation;
	/** The current mode. */
	mode: Mode;
	/** Whether the region is open. Always true for a region that is not openable. */
	open: boolean;
};

/** What the main region's `children` receives. */
export type AppShellMainState<Mode extends string = string> = {
	/** The current mode. */
	mode: Mode;
};

/** Where a region in the `custom` presentation goes: beside the main region, or laid over it like `stack`. */
export type AppShellCustomLayout = 'inline' | 'overlay';

/** What a Region's `custom` snippet receives. */
export type AppShellRegionCustomContext<
	Mode extends string = string,
	Region extends string = string
> = AppShellOpenControls & {
	/** The region's content, as its edge snippet or `children` renders it. Render it once. */
	content: Snippet;
	/** The region. */
	region: Region;
	/** The current mode. */
	mode: Mode;
	/** `inline` when the region takes room beside the main region, `overlay` when it lies over it. */
	layout: AppShellCustomLayout;
};

/** What an Area's `custom` snippet receives. */
export type AppShellAreaCustomContext<
	Mode extends string = string,
	Region extends string = string,
	Area extends string = string
> = AppShellOpenControls & {
	/** The area's element with its content. Render it once. */
	content: Snippet;
	/** The region the area is in. */
	region: Region;
	/** The area. */
	area: Area;
	/** The current mode. */
	mode: Mode;
};

/** Props of Root. Every other attribute and `class` go to the root element. */
export type AppShellRootProps<Definition extends AppShellDefinition> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children'
> & {
	/** The shell's Regions. Anything else it renders goes before the shell's element. */
	children: Snippet;
	/** Bindable layout of each mode. The current mode's places the regions; one missing from it is not shown. */
	layouts: AppShellLayouts<Definition>;
	/** Called after a region opened or closed. */
	onopenchange?: (change: AppShellOpenChange<Definition>) => void;
} & (Definition extends { responsive: object }
		? {
				/** The mode. Without it the definition's media queries pick it after mount. */
				mode?: AppShellModeId<Definition>;
			}
		: Definition extends { modes: readonly string[] }
			? {
					/** The mode. Give the same one on the server and while hydrating. */
					mode: AppShellModeId<Definition>;
				}
			: {
					/** The only mode of a definition without modes. @default 'default' */
					mode?: AppShellModeId<Definition>;
				});

/** Elements a Region can render. */
export type AppShellRegionElement =
	'aside' | 'nav' | 'main' | 'header' | 'footer' | 'section' | 'div';

/** Props every Region takes; the consumer's other attributes go to the region's element. */
type AppShellRegionBaseProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'id' | 'hidden'> & {
	/** The element the region renders. @default 'div' */
	as?: AppShellRegionElement;
	/** Makes the region the scroll owner of its content. @default false */
	scroll?: boolean;
	/** Hides the region without changing its open state. @default true */
	visible?: boolean;
};

/** Props of the main region's Region. */
export type AppShellMainRegionProps<Definition extends AppShellDefinition> =
	AppShellRegionBaseProps & {
		/** The main region's id. */
		id: Definition['main'];
		/** The region's content. */
		children: Snippet<[AppShellMainState<AppShellModeId<Definition>>]>;
		/** The main region is on no edge. */
		top?: never;
		/** The main region is on no edge. */
		bottom?: never;
		/** The main region is on no edge. */
		start?: never;
		/** The main region is on no edge. */
		end?: never;
		/** The main region is always inline. */
		custom?: never;
		/** The main region is always inline. */
		customLayout?: never;
		/** The main region is never a drawer. */
		label?: never;
		/** The main region is never a drawer. */
		closeOnNavigate?: never;
	};

/** Props of the Region of a docked region. */
export type AppShellDockedRegionProps<
	Definition extends AppShellDefinition,
	Region extends AppShellDockedRegionId<Definition>
> = AppShellRegionBaseProps & {
	/** The region's id. */
	id: Region;
	/** Content on the `top` edge, and on `bottom` when that has none. */
	top?: Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>;
	/** Content on the `bottom` edge, and on `top` when that has none. */
	bottom?: Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>;
	/** Content on the `start` edge, and on `end` when that has none. */
	start?: Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>;
	/** Content on the `end` edge, and on `start` when that has none. */
	end?: Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>;
	/** Content on every edge, in place of the edge snippets. */
	children?: Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>;
	/** Renders the region in the `custom` presentation, inside the region's element. */
	custom?: Snippet<[AppShellRegionCustomContext<AppShellModeId<Definition>, Region>]>;
	/** Whether the `custom` presentation takes room beside the main region or lies over it like `stack`. @default 'inline' */
	customLayout?: AppShellCustomLayout;
	/** Names the region's dialog in the `drawer` presentation, which needs it. */
	label?: string;
	/**
	 * Closes the region's drawer when a link inside it is followed, on `popstate` and on the Navigation
	 * API's `navigate` event. @default true
	 */
	closeOnNavigate?: boolean;
};

/** Props of Region: those of the main region, or of one docked region, picked by `id`. */
export type AppShellRegionProps<Definition extends AppShellDefinition> =
	| AppShellMainRegionProps<Definition>
	| {
			[Region in AppShellDockedRegionId<Definition>]: AppShellDockedRegionProps<Definition, Region>;
	  }[AppShellDockedRegionId<Definition>];

/** How an area is shown: `inline`, `hidden`, or by its `custom` snippet. */
export type AppShellAreaPresentation = 'inline' | 'hidden' | 'custom';

/** Elements an Area can render. */
export type AppShellAreaElement = 'div' | 'section' | 'header' | 'footer' | 'nav';

/** Props of the Area of one area. */
export type AppShellAreaPropsFor<
	Definition extends AppShellDefinition,
	Region extends AppShellRegionId<Definition>,
	Area extends AppShellAreaId<Definition, Region>
> = Omit<HTMLAttributes<HTMLElement>, 'children' | 'id' | 'hidden'> & {
	/** The region the area is in; the Area must be inside that Region. */
	region: Region;
	/** The area's id. */
	id: Area;
	/** The area's content. */
	children: Snippet;
	/** The element the area renders. @default 'div' */
	as?: AppShellAreaElement;
	/** Makes the area the scroll owner of its content. @default false */
	scroll?: boolean;
	/** How the area is shown, in every mode or by mode; a mode left out is `inline`. @default 'inline' */
	presentation?:
		AppShellAreaPresentation | { [Mode in AppShellModeId<Definition>]?: AppShellAreaPresentation };
	/** Renders the area in the `custom` presentation. */
	custom?: Snippet<[AppShellAreaCustomContext<AppShellModeId<Definition>, Region, Area>]>;
};

/** Props of Area: those of one area of one region, picked by `region` and `id`. */
export type AppShellAreaProps<Definition extends AppShellDefinition> = {
	[Region in AppShellRegionId<Definition>]: {
		[Area in AppShellAreaId<Definition, Region>]: AppShellAreaPropsFor<Definition, Region, Area>;
	}[AppShellAreaId<Definition, Region>];
}[AppShellRegionId<Definition>];

/** What Trigger's snippet receives. */
export type AppShellTriggerContext = AppShellOpenControls & {
	/**
	 * Attach to the one real button that opens and closes the region with `{@attach attachment}`. It
	 * toggles the region on click, and sets `aria-controls` and `aria-expanded` while the region is
	 * docked as `collapsible` or `drawer`, and `aria-haspopup="dialog"` while it is a `drawer`.
	 */
	attachment: Attachment<HTMLElement>;
};

/** Props of Trigger. */
export type AppShellTriggerProps<Definition extends AppShellDefinition> = {
	/** The openable region the trigger opens and closes. */
	for: AppShellOpenableRegionId<Definition>;
	/** Renders the control; apply `{@attach attachment}` to a real button. */
	children: Snippet<[AppShellTriggerContext]>;
	/** The modes the trigger renders in. Every mode when omitted. */
	modes?: readonly AppShellModeId<Definition>[];
};

/** What `use()` returns: the shell's mode and the open state of its regions. */
export type AppShellController<Definition extends AppShellDefinition> = {
	/** The current mode. */
	readonly mode: AppShellModeId<Definition>;
	/** Whether an openable region is open. */
	isOpen(region: AppShellOpenableRegionId<Definition>): boolean;
	/** Opens an openable region. */
	open(region: AppShellOpenableRegionId<Definition>): void;
	/** Closes an openable region. */
	close(region: AppShellOpenableRegionId<Definition>): void;
	/** Opens an openable region when it is closed and closes it when it is open. */
	toggle(region: AppShellOpenableRegionId<Definition>): void;
};

/** What `defineAppShell` returns: the components and controller of one definition. */
export type AppShell<Definition extends AppShellDefinition> = {
	/** The shell's element. Renders the Regions in its `children` where the current layout puts them. */
	Root: Component<AppShellRootProps<Definition>, {}, 'layouts'>;
	/** One region. Renders nothing where it is written; Root renders it in its place. */
	Region: Component<AppShellRegionProps<Definition>>;
	/** One area of a region, rendered where it is written inside its Region. */
	Area: Component<AppShellAreaProps<Definition>>;
	/** Opens and closes an openable region through the control its snippet renders. */
	Trigger: Component<AppShellTriggerProps<Definition>>;
	/** The controller of the nearest Root of this shell. Call it while a component below Root initialises. */
	use(): AppShellController<Definition>;
	/** The definition, frozen. */
	readonly definition: Readonly<Definition>;
};
