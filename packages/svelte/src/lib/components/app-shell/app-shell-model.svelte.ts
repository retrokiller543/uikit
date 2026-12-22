import { untrack, type Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import { SvelteMap } from 'svelte/reactivity';
import { AppShellError } from './errors.js';
import {
	cleanLayout,
	dockGrid,
	moveRegion,
	presentRegion,
	sameLayout,
	visualOrder
} from './layout.js';
import { runLayoutChange, swapsComponent } from './moves.js';
import type {
	AppShellDefinition,
	AppShellDock,
	AppShellEdge,
	AppShellCustomLayout,
	AppShellLayout,
	AppShellOpenChangeSource,
	AppShellOpenControls,
	AppShellPresentation,
	AppShellRegionCustomContext,
	AppShellRegionElement,
	AppShellRegionState,
	AppShellTransition
} from './types.js';

/** What `defineAppShell` hands its components: the definition and the context keys of one shell. */
export type AppShellBinding = {
	readonly definition: Readonly<AppShellDefinition>;
	/** Key of the Root's model in the context. */
	readonly root: object;
	/** Key of the id of the region whose content is rendering. */
	readonly region: object;
};

type RegionSnippet = Snippet<[AppShellRegionState]>;

/** The props a Region registers, read by Root when it renders the region in its place. */
export type RegionRegistration = Omit<HTMLAttributes<HTMLElement>, 'children' | 'id' | 'hidden'> & {
	id: string;
	as?: AppShellRegionElement;
	scroll?: boolean;
	visible?: boolean;
	top?: RegionSnippet;
	bottom?: RegionSnippet;
	start?: RegionSnippet;
	end?: RegionSnippet;
	/** The main region's gets only the mode. */
	children?: RegionSnippet;
	custom?: Snippet<[AppShellRegionCustomContext]>;
	customLayout?: AppShellCustomLayout;
	label?: string;
	closeOnNavigate?: boolean;
};

/** Where and how Root renders one registered region. */
export type Placement = {
	region: string;
	/** Undefined for the main region. */
	edge?: AppShellEdge;
	presentation: AppShellPresentation;
	/** The `grid-area`; undefined when the region is not shown. */
	area?: string;
	/** The dock's size, for a region laid over the main one. */
	size?: string;
	/** Laid over the main region: `stack`, or `custom` with an `overlay` layout. */
	overlay: boolean;
	shown: boolean;
	open: boolean;
};

/** The options of Root a model reads. */
export type ModelOptions = {
	id: () => string;
	mode: () => string | undefined;
	layouts: () => Record<string, AppShellLayout> | undefined;
	/** Writes the layout of one mode to Root's `layouts`. */
	setLayout: (mode: string, layout: AppShellLayout) => void;
	transition: () => AppShellTransition;
	onopenchange: (change: {
		region: string;
		open: boolean;
		source: AppShellOpenChangeSource;
	}) => void;
};

/** Presentations that follow the open state of an openable region. */
const FOLLOWS_OPEN: AppShellPresentation[] = ['collapsible', 'drawer'];

/** Presentations that never show the region in the grid; a drawer shows it in its dialog. */
const NOT_SHOWN: AppShellPresentation[] = ['hidden', 'drawer'];

/** The state of one Root: the registered regions and areas, the mode, the open state and the placement. */
export class AppShellModel {
	readonly definition: Readonly<AppShellDefinition>;
	readonly #options: ModelOptions;
	readonly #regions = new SvelteMap<string, RegionRegistration>();
	readonly #openers = new SvelteMap<string, HTMLElement>();
	readonly #areas: string[] = [];
	#open = $state<Record<string, boolean>>({});
	#matched = $state<string>();

	constructor(binding: AppShellBinding, options: ModelOptions) {
		const { definition } = binding;

		this.definition = definition;
		this.#options = options;
		this.#open = Object.fromEntries(
			Object.entries(definition.regions)
				.filter(([, region]) => region.openable)
				.map(([id, region]) => [id, region.defaultOpen ?? false])
		);

		if (definition.modes && !definition.responsive && untrack(options.mode) === undefined) {
			throw new AppShellError(
				'missing-mode',
				'AppShell: Root needs a mode when the definition has modes and no responsive.'
			);
		}
	}

	/** The current mode: Root's `mode`, else the one the media queries picked, else the server's. */
	get mode(): string {
		return (
			this.#options.mode() ?? this.#matched ?? this.definition.responsive?.initial ?? 'default'
		);
	}

	/** The id of the shell's element. */
	get id(): string {
		return this.#options.id();
	}

	readonly #placed = $derived.by(() => this.#place());

	/** The grid and the registered regions in reading order with their placement. */
	get placed() {
		return this.#placed;
	}

	/** The props a Region registered. */
	region(id: string): RegionRegistration | undefined {
		return this.#regions.get(id);
	}

	/** The presentation of a region the current layout places, else undefined. */
	presentationOf(region: string): AppShellPresentation | undefined {
		return this.placed.regions.find((placement) => placement.region === region)?.presentation;
	}

	/**
	 * Whether a region that is shown only while open is expanded: open and not hidden by `visible`.
	 * Undefined for a region that does not follow its open state or is not placed.
	 */
	expanded(region: string): boolean | undefined {
		const placement = this.placed.regions.find(
			(placement) => placement.region === region && FOLLOWS_OPEN.includes(placement.presentation)
		);

		return placement && placement.open && this.#regions.get(region)?.visible !== false;
	}

	regionElementId(region: string): string {
		return this.#elementId('region', region);
	}

	/** The id of the dialog of a region in the `drawer` presentation. */
	drawerElementId(region: string): string {
		return this.#elementId('drawer', region);
	}

	areaElementId(region: string, area: string): string {
		return this.#elementId('area', region, area);
	}

	isOpen(region: string): boolean {
		return this.definition.regions[region]?.openable ? (this.#open[region] ?? false) : true;
	}

	/** The Trigger whose click opened the region, until the region closes. */
	opener(region: string): HTMLElement | undefined {
		return this.#openers.get(region);
	}

	/** Notes the Trigger whose click is about to open the region. */
	setOpener(region: string, element: HTMLElement): void {
		this.#openers.set(region, element);
	}

	/** Opens or closes an openable region and tells `onopenchange` when that changed it. */
	setOpen(region: string, open: boolean, source: AppShellOpenChangeSource): void {
		if (!this.definition.regions[region]?.openable) {
			throw new AppShellError('not-openable', `AppShell: region "${region}" is not openable.`);
		}

		if (this.#open[region] === open) return;

		this.#open[region] = open;
		if (!open) this.#openers.delete(region);
		this.#options.onopenchange({ region, open, source });
	}

	/**
	 * The open state of `region` and the functions that change it, telling `onopenchange` the `source`.
	 * For a region that is not openable, `open` is always true and the functions do nothing, or throw
	 * with `notOpenable: 'throw'`.
	 */
	openControls(
		region: string,
		source: AppShellOpenChangeSource,
		notOpenable: 'ignore' | 'throw' = 'ignore'
	): AppShellOpenControls {
		const isOpen = () => this.isOpen(region);
		const set = (open: boolean) => {
			if (notOpenable === 'throw' || this.definition.regions[region]?.openable) {
				this.setOpen(region, open, source);
			}
		};

		return {
			get open() {
				return isOpen();
			},
			openRegion: () => set(true),
			closeRegion: () => set(false),
			toggle: () => set(!isOpen())
		};
	}

	/**
	 * Adds a Region's props. Root renders the region from them; the returned function removes them. A
	 * Region registers while Root's children render, before Root reads the regions, so this writes
	 * untracked.
	 */
	registerRegion(props: RegionRegistration): () => void {
		const { id } = props;

		if (!Object.hasOwn(this.definition.regions, id)) {
			throw new AppShellError('unknown-region', `AppShell: unknown region "${id}".`);
		}

		if (this.#regions.has(id)) {
			throw new AppShellError('duplicate-region', `AppShell: region "${id}" is rendered twice.`);
		}

		untrack(() => this.#regions.set(id, props));

		return () => untrack(() => this.#regions.delete(id));
	}

	/** Notes an Area for the check of required areas; the returned function removes it. */
	registerArea(region: string, area: string): () => void {
		const key = `${region}\n${area}`;

		this.#areas.push(key);

		return () => {
			const index = this.#areas.indexOf(key);

			if (index >= 0) this.#areas.splice(index, 1);
		};
	}

	/**
	 * Throws when a required region is not rendered, or a required area of a region the current layout
	 * places. Areas register only when their region is rendered.
	 */
	validate(): void {
		for (const [id, region] of Object.entries(this.definition.regions)) {
			const placed = this.placed.regions.some((placement) => placement.region === id);

			if (region.required && !this.#regions.has(id)) {
				throw new AppShellError('missing-region', `AppShell: required region "${id}" is missing.`);
			}

			for (const area of placed ? (region.requiredAreas ?? []) : []) {
				if (!this.#areas.includes(`${id}\n${area}`)) {
					throw new AppShellError(
						'missing-area',
						`AppShell: required area "${area}" of region "${id}" is missing.`
					);
				}
			}
		}
	}

	/** Docks `region` on `edge` in the current mode's layout; a move the definition does not allow does nothing. */
	move(region: string, edge: AppShellEdge, index?: number): void {
		this.#change((layout) => moveRegion(this.definition, layout, region, edge, index));
	}

	/** Shows a docked region in `presentation`; does nothing where that is not allowed. */
	setPresentation(region: string, presentation: AppShellPresentation): void {
		this.#change((layout) => presentRegion(this.definition, layout, region, presentation));
	}

	/** Follows the definition's media queries; returns the function that stops. */
	followQueries(): (() => void) | undefined {
		const queries = this.definition.responsive?.queries;

		if (!queries) return undefined;

		const lists = Object.entries(queries).map(
			([mode, query]) => [mode, matchMedia(query)] as const
		);
		const update = () => {
			this.#matched = lists.find(([, list]) => list.matches)?.[0];
		};

		update();
		for (const [, list] of lists) list.addEventListener('change', update);

		return () => {
			for (const [, list] of lists) list.removeEventListener('change', update);
		};
	}

	/**
	 * An element id of the shell. The shell's id and the names are escaped, so no `-` in one can be read
	 * as a separator.
	 */
	#elementId(kind: 'region' | 'area' | 'drawer', ...names: string[]): string {
		const escape = (name: string) =>
			name.replace(/[^a-z0-9]/gi, (char) => `_${char.charCodeAt(0).toString(16)}_`);

		return [escape(this.id), kind, ...names.map(escape)].join('-');
	}

	/** The layout of a mode, the current one by default, without the docks the definition does not allow. */
	#layout(mode = this.mode): AppShellDock[] {
		return cleanLayout(this.definition, this.#options.layouts()?.[mode] ?? []);
	}

	/**
	 * Writes the current mode's layout as `next` makes it from the current one, unless `next` gives
	 * none or the same. It runs as Root's `transition` says when a region's component changes; the
	 * layout is made again when the write runs, since a view transition runs it later.
	 */
	#change(next: (layout: AppShellDock[]) => AppShellDock[] | undefined): void {
		const mode = this.mode;
		const layout = this.#layout();
		const changed = next(layout);

		if (!changed || sameLayout(layout, changed)) return;

		const swaps = swapsComponent(this.#regions.values(), layout, changed);
		const write = () => {
			const written = next(this.#layout(mode));

			if (written) this.#options.setLayout(mode, written);
		};

		runLayoutChange(write, swaps, untrack(this.#options.transition));
	}

	#place() {
		const { main } = this.definition;
		const mainRegion = this.#regions.get(main);
		const docks = this.#layout().filter(({ region }) => this.#regions.has(region));
		const order = visualOrder(docks, main).filter((region) => this.#regions.has(region));
		const placements = new Map<string, Placement>(
			docks.map((dock) => [dock.region, this.#placement(dock)])
		);
		const takesRoom = (dock: AppShellDock) => {
			const placement = placements.get(dock.region)!;

			return placement.shown && !placement.overlay;
		};
		const grid = dockGrid(docks.filter(takesRoom));

		for (const placement of placements.values()) {
			if (placement.shown) {
				placement.area = placement.overlay ? grid.main : grid.areas[placement.region];
			}
		}

		placements.set(main, {
			region: main,
			presentation: 'inline',
			area: grid.main,
			overlay: false,
			shown: mainRegion?.visible !== false,
			open: true
		});

		return { grid, regions: order.map((region) => placements.get(region)!) };
	}

	#placement({ region, edge, size, presentation = 'inline' }: AppShellDock): Placement {
		const props = this.#regions.get(region)!;
		const open = this.isOpen(region);
		const overlay =
			presentation === 'stack' || (presentation === 'custom' && props.customLayout === 'overlay');
		const shown =
			props.visible !== false &&
			!NOT_SHOWN.includes(presentation) &&
			(open || !FOLLOWS_OPEN.includes(presentation));

		return { region, edge, presentation, size, overlay, shown, open };
	}
}
