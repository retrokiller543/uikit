import { drag, nudge, toggle, toggled, type Grip, type Layout } from './collapsing.js';
import type { SplitPaneOrientation } from './types.js';

/**
 * What a key does to the layout, or `undefined` for a key a separator does not handle: an arrow key
 * along the orientation, Home, End, and Enter beside a collapsible pane. `step` is negative where the
 * panes run from right to left. Home and End open a collapsed pane but collapse none.
 */
export function keyChange(
	key: string,
	orientation: SplitPaneOrientation,
	step: number,
	collapsible: readonly boolean[],
	index: number
): ((grip: Grip) => Layout) | undefined {
	const horizontal = orientation === 'horizontal';
	const pane = toggled(collapsible, index);

	switch (key) {
		case horizontal ? 'ArrowLeft' : 'ArrowUp':
			return (grip) => nudge(grip, -step);
		case horizontal ? 'ArrowRight' : 'ArrowDown':
			return (grip) => nudge(grip, step);
		case 'Home':
			return (grip) => drag(grip, -Infinity, false);
		case 'End':
			return (grip) => drag(grip, Infinity, false);
		case 'Enter':
			return pane === undefined ? undefined : (grip) => toggle(grip, pane);
		default:
			return undefined;
	}
}
