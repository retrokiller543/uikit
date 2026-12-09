import type { Snippet } from 'svelte';
import type { AriaRole } from 'svelte/elements';

import type { FloatingPlacement } from '@tosic/uikit-core/floating';

export type { FloatingCorner, FloatingPlacement, FloatingSide } from '@tosic/uikit-core/floating';
/** Semantic category of a floating layer, exposed as its `data-kind` for theming. */
export type FloatingLayerKind = 'tooltip' | 'popover' | 'menu' | 'listbox' | 'custom';

/** Options for {@link createFloatingLayer}. */
export type FloatingLayerOptions = {
	/** Element the layer is positioned against. */
	anchor: HTMLElement;
	/** Snippet rendered inside the layer each time it is shown. */
	content: Snippet;
	/** DOM id of the layer element, for `aria-describedby`, `aria-controls` and similar. @default a generated unique id */
	id?: string;
	/** ARIA role of the layer element, such as `'tooltip'`, `'dialog'` or `'listbox'`. No role by default. */
	role?: AriaRole;
	/** Accessible name of the layer. */
	ariaLabel?: string;
	/** Id of the element that names the layer. */
	ariaLabelledby?: string;
	/** Sets `aria-multiselectable` on the layer; for a multi-select listbox. @default false */
	ariaMultiselectable?: boolean;
	/** Svelte context map made available to `content`, since the layer is mounted outside the anchor's component tree. */
	context?: Map<unknown, unknown>;
	/** Category exposed as `data-kind` on the layer for theming. @default 'custom' */
	kind?: FloatingLayerKind;
	/** Preferred side or corner. The layer flips or shifts to stay in the viewport. @default 'top' */
	placement?: FloatingPlacement;
	/** Distance between anchor and layer, in pixels. Negative values count as 0. @default 8 */
	offset?: number;
	/** Minimum distance from the viewport edge, in pixels. Negative values count as 0. @default 8 */
	viewportPadding?: number;
	/** Maximum layer width as a CSS length, or a number of pixels. @default '20rem' */
	maxWidth?: number | string;
	/** Maximum height of the dedicated floating content scroller. Omit for caller-owned scrolling. */
	maxHeight?: number | string;
	/** Keeps the floating layer at least as wide as its anchor. */
	matchAnchorWidth?: boolean;
	/** Lets the pointer hit the layer: sets `data-interactive`, which turns structural `pointer-events` back on (layers ignore the pointer by default). @default false */
	interactive?: boolean;
	/** Called when the pointer enters the layer. */
	onPointerEnter?: () => void;
	/** Called when the pointer leaves the layer. */
	onPointerLeave?: () => void;
	/** Called for key presses that occur inside the layer. */
	onKeyDown?: (event: KeyboardEvent) => void;
};

/** Handle returned by {@link createFloatingLayer}. */
export type FloatingLayerController = {
	/** The mounted layer element, or undefined while hidden. */
	readonly element: HTMLElement | undefined;
	/** True while the layer is mounted. Not reactive. */
	readonly open: boolean;
	/** Mounts and positions the layer. Does nothing if it is already open or destroyed. */
	show(): void;
	/** Unmounts the layer and stops tracking the anchor. The controller can show it again. */
	hide(): void;
	/** Recomputes the position now. Called automatically on resize, scroll and size changes; needs a visible layer. */
	reposition(): void;
	/** Hides the layer and makes the controller permanently inert. */
	destroy(): void;
};
