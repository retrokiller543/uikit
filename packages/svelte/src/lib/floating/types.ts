import type { Snippet } from 'svelte';
import type { AriaRole } from 'svelte/elements';

import type { FloatingPlacement } from '@tosic/uikit-core/floating';

export type { FloatingCorner, FloatingPlacement, FloatingSide } from '@tosic/uikit-core/floating';
export type FloatingLayerKind = 'tooltip' | 'popover' | 'menu' | 'listbox' | 'custom';

export type FloatingLayerOptions = {
	anchor: HTMLElement;
	content: Snippet;
	id?: string;
	role?: AriaRole;
	ariaLabel?: string;
	ariaLabelledby?: string;
	ariaMultiselectable?: boolean;
	context?: Map<unknown, unknown>;
	kind?: FloatingLayerKind;
	placement?: FloatingPlacement;
	offset?: number;
	viewportPadding?: number;
	maxWidth?: number | string;
	/** Maximum height of the dedicated floating content scroller. Omit for caller-owned scrolling. */
	maxHeight?: number | string;
	/** Keeps the floating layer at least as wide as its anchor. */
	matchAnchorWidth?: boolean;
	interactive?: boolean;
	onPointerEnter?: () => void;
	onPointerLeave?: () => void;
	onKeyDown?: (event: KeyboardEvent) => void;
};

export type FloatingLayerController = {
	readonly element: HTMLElement | undefined;
	readonly open: boolean;
	show(): void;
	hide(): void;
	reposition(): void;
	destroy(): void;
};
