import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';

/** The axis the panes line up on: `horizontal` puts them side by side, `vertical` stacks them. */
export type SplitPaneOrientation = 'horizontal' | 'vertical';

/** A size limit: a percentage of the room the panes share (`20`) or pixels (`'200px'`). */
export type SplitPaneLimit = number | `${number}px`;

/** What moved a separator. */
export type SplitPaneResizeSource = 'pointer' | 'keyboard';

/** What a pane's `content` snippet and the `pane` snippet receive about the pane they render. */
export type SplitPaneState = {
	/** Size shown, as a percentage of the room the panes share. */
	size: number;
	/** Position of the pane in the list. */
	index: number;
	/** Number of panes. */
	count: number;
	/** The orientation of the SplitPane. */
	orientation: SplitPaneOrientation;
	/** Whether the pane is collapsed: it stays mounted with size 0. */
	collapsed: boolean;
};

/** One pane of a SplitPane. Extra members are kept and reach the snippets and the events. */
export type SplitPanePane = {
	/** Identity of the pane: sizes are stored by it. Non-empty and unique. */
	id: string;
	/** Name of the pane. The default separator label uses it. */
	label: string;
	/**
	 * Renders the pane's content, unless a `pane` snippet on the component renders every pane. It
	 * receives this pane, extra members included, so the snippet may name the type of its own pane.
	 */
	content?: Snippet<[pane: any, state: SplitPaneState]>;
	/** Initial size as a percentage of the room the panes share. Panes without one share the rest equally. */
	size?: number;
	/** Smallest size, a percentage (`20`) or pixels (`'200px'`). @default 0 */
	min?: SplitPaneLimit;
	/** Largest size, a percentage (`80`) or pixels (`'600px'`). @default 100 */
	max?: SplitPaneLimit;
	/** Whether the pane can collapse to nothing. @default false */
	collapsible?: boolean;
};

/**
 * Sizes by pane id, as percentages of the room the panes share. Plain JSON, safe to store. The entry
 * of a collapsed pane is the size it comes back to, and the open panes share the whole room in
 * proportion to theirs.
 */
export type SplitPaneSizes = Record<string, number>;

/** What the events of a resize have in common. */
interface SplitPaneResizeBase<Pane extends SplitPanePane> {
	/** The sizes after the change, or when the drag or key press ended, as `sizes` holds them. */
	readonly sizes: SplitPaneSizes;
	/** The pane before the separator that moved. */
	readonly before: Pane;
	/** The pane after the separator that moved. */
	readonly after: Pane;
	/** What moved the separator. */
	readonly source: SplitPaneResizeSource;
	/** The pointer or keyboard event behind the change. */
	readonly event: PointerEvent | KeyboardEvent;
}

/** Passed to `onresize` for each change of sizes. */
export interface SplitPaneResizeEvent<
	Pane extends SplitPanePane = SplitPanePane
> extends SplitPaneResizeBase<Pane> {
	/** The sizes before the change. */
	readonly previousSizes: SplitPaneSizes;
}

/** Passed to `onresizeend` once per drag or key press that changed something. */
export interface SplitPaneResizeEndEvent<
	Pane extends SplitPanePane = SplitPanePane
> extends SplitPaneResizeBase<Pane> {
	/** The sizes when it started. */
	readonly startSizes: SplitPaneSizes;
}

/** Accessible names a SplitPane writes. */
export interface SplitPaneLabels<Pane extends SplitPanePane = SplitPanePane> {
	/** Name of the separator between two panes. @default `Resize <label of the pane before>` */
	separator?: (before: Pane, after: Pane) => string;
}

/** The data a {@link SplitPane} renders. */
type SplitPaneSource<Pane extends SplitPanePane> = {
	/** The panes, in order. Each id must be non-empty and unique; SplitPane throws otherwise. */
	panes: readonly Pane[];
};

/** How a {@link SplitPane} lets a consumer customize its presentation. */
type SplitPaneTemplates<Pane extends SplitPanePane> = {
	/** Renders the content of every pane, in place of the panes' own `content`. */
	pane?: Snippet<[pane: Pane, state: SplitPaneState]>;
};

/** Props of {@link SplitPane}. `class` and every other attribute go to the root element. */
export type SplitPaneProps<Pane extends SplitPanePane = SplitPanePane> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'onresize'
> &
	DataDrivenAuthoring<SplitPaneSource<Pane>, SplitPaneTemplates<Pane>> & {
		/** Sizes by pane id, as percentages; they win over the panes' own `size` and are scaled to add up to 100. Bindable, and written only when a person resizes, collapses or opens a pane. */
		sizes?: SplitPaneSizes;
		/** Ids of the collapsed panes; those of panes that are not there or not `collapsible` have no effect. Bindable, and written only when a person collapses or opens a pane. @default [] */
		collapsed?: readonly string[];
		/** The axis the panes line up on. A vertical SplitPane needs a height. @default 'horizontal' */
		orientation?: SplitPaneOrientation;
		/** Percentage points an arrow key moves a separator by. @default 5 */
		step?: number;
		/** Stops resizing and collapsing by pointer and keyboard, also during a drag, and takes the separators out of the tab order. @default false */
		disabled?: boolean;
		/** Accessible names, to translate or change them. */
		labels?: SplitPaneLabels<NoInfer<Pane>>;
		/** Runs when a person collapses or opens a pane, with the new `collapsed`, after it and `sizes` are written. */
		oncollapsedchange?: (collapsed: string[]) => void;
		/** Runs for each change of sizes a person makes, collapsing included, after `sizes` is written. */
		onresize?: (event: SplitPaneResizeEvent<NoInfer<Pane>>) => void;
		/** Runs once at the end of a drag or key press that changed something: the place to save `sizes` and `collapsed`. */
		onresizeend?: (event: SplitPaneResizeEndEvent<NoInfer<Pane>>) => void;
	};
