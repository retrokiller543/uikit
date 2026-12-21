import type { Layout } from './collapsing.js';
import type { SplitPanePane, SplitPaneResizeSource, SplitPaneSizes } from './types.js';

/** One drag or key press. Every move is computed from the layout at its start. */
export type Gesture<Pane extends SplitPanePane> = {
	readonly panes: readonly Pane[];
	/** Index of the pane before the separator. */
	readonly index: number;
	readonly source: SplitPaneResizeSource;
	/** Pixels the panes share. */
	readonly room: number;
	readonly start: Layout;
	/** The stored sizes at the start, those of absent panes included. */
	readonly startSizes: SplitPaneSizes;
	layout: Layout;
	changed: boolean;
	event: PointerEvent | KeyboardEvent;
	/** Lets go of the pointer. */
	readonly release?: () => void;
};

/** What both resize events say about the separator that moved. */
export function moved<Pane extends SplitPanePane>(
	{ panes, index, source }: Gesture<Pane>,
	event: PointerEvent | KeyboardEvent
) {
	return { before: panes[index], after: panes[index + 1], source, event };
}
