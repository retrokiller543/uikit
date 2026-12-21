import type { Snippet } from 'svelte';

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
};

/** One pane of a SplitPane. Extra members are kept and reach the snippets and the events. */
export type SplitPanePane = {
	/** Identity of the pane: sizes are stored by it. Non-empty and unique. */
	id: string;
	/** Name of the pane. The default separator label uses it. */
	label: string;
	/** Renders the pane's content, unless a `pane` snippet on the component renders every pane. */
	content?: Snippet<[SplitPanePane, SplitPaneState]>;
	/** Initial size as a percentage of the room the panes share. Panes without one share the rest equally. */
	size?: number;
	/** Smallest size, a percentage (`20`) or pixels (`'200px'`). @default 0 */
	min?: SplitPaneLimit;
	/** Largest size, a percentage (`80`) or pixels (`'600px'`). @default 100 */
	max?: SplitPaneLimit;
};

/** Sizes by pane id, as percentages of the room the panes share. Plain JSON, safe to store. */
export type SplitPaneSizes = Record<string, number>;

/** Passed to `onresize` for each change of sizes. */
export interface SplitPaneResizeEvent<Pane extends SplitPanePane = SplitPanePane> {
	/** The sizes after the change. */
	readonly sizes: SplitPaneSizes;
	/** The sizes before the change. */
	readonly previousSizes: SplitPaneSizes;
	/** The pane before the separator that moved. */
	readonly before: Pane;
	/** The pane after the separator that moved. */
	readonly after: Pane;
	/** What moved the separator. */
	readonly source: SplitPaneResizeSource;
	/** The pointer or keyboard event behind the change. */
	readonly event: Event;
}

/** Passed to `onresizeend` once per drag or key press that changed something. */
export interface SplitPaneResizeEndEvent<Pane extends SplitPanePane = SplitPanePane> {
	/** The sizes when the drag or key press ended. */
	readonly sizes: SplitPaneSizes;
	/** The sizes when it started. */
	readonly startSizes: SplitPaneSizes;
	/** The pane before the separator that moved. */
	readonly before: Pane;
	/** The pane after the separator that moved. */
	readonly after: Pane;
	/** What moved the separator. */
	readonly source: SplitPaneResizeSource;
	/** The pointer or keyboard event that ended it. */
	readonly event: Event;
}

/** Accessible names a SplitPane writes. */
export interface SplitPaneLabels<Pane extends SplitPanePane = SplitPanePane> {
	/** Name of the separator between two panes. @default `Resize <label of the pane before>` */
	separator?: (before: Pane, after: Pane) => string;
}
