import type { HTMLAttributes } from 'svelte/elements';
import type { AccessibleName } from '../../utils/index.js';

/** How the bar sits in its scroll container: stuck to its end in the flow, or laid over it. */
export type ActionBarPlacement = 'sticky' | 'overlay';

/**
 * Props of {@link ActionBar}: an accessible name is required. `class` and every other attribute go
 * to the bar's root element.
 */
export type ActionBarProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'role' | 'aria-label' | 'aria-labelledby'
> &
	AccessibleName & {
		/**
		 * `sticky` keeps the bar at the end of its scroll container, in the flow. `overlay` lays it over
		 * the end of a view that does not scroll with it, so the bar sits beside the scroller, which is
		 * the `host`, and the host reserves the bar's room. @default 'sticky'
		 */
		placement?: ActionBarPlacement;
		/**
		 * The element that scrolls and keeps room free for the bar: it gets `--ui-action-bar-size` and
		 * `data-ui-action-bar-host`. @default the bar's parent element
		 */
		host?: HTMLElement | null;
		/** Shows the bar. Without `keepSpace` a hidden bar is removed from the markup. @default true */
		visible?: boolean;
		/**
		 * Keeps a hidden bar rendered, inert and `aria-hidden`, so the room it takes stays reserved and
		 * the view does not jump. @default false
		 */
		keepSpace?: boolean;
	};
