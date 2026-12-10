import type { FloatingPlacement } from '@tosic/uikit-core/floating';

export type { FloatingCorner, FloatingPlacement, FloatingSide } from '@tosic/uikit-core/floating';

/**
 * How the layer uses the Popover API; written to its `popover` attribute. `'auto'` layers close on
 * an outside press and on Escape (the browser closes the topmost one first, before an enclosing
 * modal dialog), and stay open while a layer opened inside them is open. `'manual'` layers close
 * only when their owner closes them: use it for tooltips, for a listbox whose combobox keeps focus
 * and for a component that turns off both Escape and outside dismissal.
 */
export type FloatingLayerMode = 'auto' | 'manual';

/**
 * What closed a layer that its owner did not close. `'escape'`: the Escape key (the browser's close
 * request). `'outside'`: anything else the browser closes an `'auto'` layer for: a press outside it,
 * another `'auto'` layer opening that is not opened from inside it, a modal dialog opening outside
 * it, or an enclosing `'auto'` layer closing. The browser never closes a `'manual'` layer.
 */
export type FloatingDismissSource = 'escape' | 'outside';

/** Options for {@link floatingLayer} and {@link FloatingLayerController.update}. */
export type FloatingLayerOptions = {
	/** Element the layer is positioned against; focus returns to it when the layer closes with focus inside. The layer stays hidden while it is undefined. */
	anchor: HTMLElement | undefined;
	/** Whether the layer is shown. @default true */
	open?: boolean;
	/** Popover API mode of the layer. @default 'auto' */
	mode?: FloatingLayerMode;
	/** Preferred side or corner. The layer flips or shifts to stay in the viewport. @default 'top' */
	placement?: FloatingPlacement;
	/** Distance between anchor and layer, in pixels. Negative values count as 0. @default 8 */
	offset?: number;
	/** Minimum distance from the viewport edge, in pixels. Negative values count as 0. @default 8 */
	viewportPadding?: number;
	/** Maximum layer width as a CSS length, or a number of pixels. The viewport width minus its padding caps it too. @default '20rem' */
	maxWidth?: number | string;
	/** Maximum height of the layer's `data-ui-floating-content` child, which then scrolls; the viewport height minus its padding caps it too. Omit for caller-owned scrolling. */
	maxHeight?: number | string;
	/** Keeps the layer at least as wide as its anchor. @default false */
	matchAnchorWidth?: boolean;
	/** Called when the browser closed the layer, with what closed it, so the owner can sync its state. Not called when the owner closes it (`open: false`, no anchor, `destroy()`). */
	onDismiss?: (source: FloatingDismissSource) => void;
};

/** Handle returned by {@link createFloatingLayer}. */
export type FloatingLayerController = {
	/** Applies new options: shows or hides the layer for `open`, and repositions it in place while it stays open. */
	update(options: FloatingLayerOptions): void;
	/** Recomputes the position now. Called automatically on resize, scroll and size changes; needs an open layer. */
	reposition(): void;
	/** Hides the layer, returns focus as a close does and stops all listeners. The controller is inert afterwards. */
	destroy(): void;
};
