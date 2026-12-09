import type { Snippet } from 'svelte';
import type { FloatingPlacement } from '../../floating/index.js';

/** Tooltip body: a plain string (rendered as escaped text) or a snippet for rich, non-interactive content. */
export type TooltipContent = string | Snippet;
/** Preferred side or corner of the trigger the tooltip appears on. */
export type TooltipPlacement = FloatingPlacement;

/** Full options object accepted by {@link tooltip}. */
export type TooltipOptions = {
	/** Text or a snippet containing rich, non-interactive tooltip content. */
	content: TooltipContent;
	/** Preferred side or diagonal corner. The tooltip flips or shifts to stay in the viewport. @default 'top' */
	placement?: TooltipPlacement;
	/** Delay before showing the tooltip, in milliseconds. @default 400 */
	openDelay?: number;
	/** Delay before hiding the tooltip, in milliseconds. @default 80 */
	closeDelay?: number;
	/** Distance between the trigger and tooltip, in pixels. @default 8 */
	offset?: number;
	/** Minimum distance from the viewport edge, in pixels. @default 8 */
	viewportPadding?: number;
	/** Maximum tooltip width as a CSS length or pixel value. @default '20rem' */
	maxWidth?: number | string;
	/** Prevents the tooltip from opening while retaining the attachment. @default false */
	disabled?: boolean;
};

/** Every `TooltipOptions` field except `content`, for the `tooltip(content, config)` form. */
export type TooltipConfig = Omit<TooltipOptions, 'content'>;
