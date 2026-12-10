import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import type { FloatingPlacement } from '../../floating/index.js';

/** What opened or closed a {@link Popover}. */
export type PopoverOpenChangeSource = 'trigger' | 'content' | 'escape' | 'outside';

/** The change `onopenchange` reports. */
export interface PopoverOpenChangeEvent {
	/** The disclosure state after the change. */
	open: boolean;
	/** What caused the change: the trigger's controls, the content's controls, Escape or an outside press. */
	source: PopoverOpenChangeSource;
	/** The element the `attachment` was applied to. */
	trigger: HTMLElement;
}

/** What the `trigger` snippet receives. */
export interface PopoverTriggerState {
	/** Apply to the trigger control with `{@attach attachment}`: registers it as the anchor and wires its ARIA. */
	attachment: Attachment<HTMLElement>;
	/** Whether the panel is shown. */
	readonly open: boolean;
	/** Opens the panel, reporting source `'trigger'`. */
	show(): void;
	/** Closes the panel, reporting source `'trigger'`. */
	close(): void;
	/** Flips the panel, reporting source `'trigger'`. */
	toggle(): void;
}

/** What the `content` snippet receives. */
export interface PopoverContentState {
	/** Whether the panel is shown. */
	readonly open: boolean;
	/** Opens the panel, reporting source `'content'`; for hover handoff into the panel. */
	show(): void;
	/** Closes the panel and reports source `'content'`; focus returns to the trigger. */
	close(): void;
	/** Flips the panel, reporting source `'content'`. */
	toggle(): void;
}

/** Native `<div>` attributes, minus those the popover owns. They go to the panel, the `data-ui-popover` dialog element. */
type NativePanelProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'content' | 'onchange' | 'id' | 'role' | 'tabindex' | 'popover'
>;

/** Props of {@link Popover}. */
export type PopoverProps = NativePanelProps & {
	/** Renders the one real, focusable trigger control, with `{@attach attachment}` applied to it. The consumer wires `show`, `close` or `toggle` to the events it chooses. */
	trigger: Snippet<[PopoverTriggerState]>;
	/** Renders the panel's content. Interactive content is welcome. */
	content: Snippet<[PopoverContentState]>;
	/**
	 * Whether the panel is shown; bindable.
	 * @default false
	 */
	open?: boolean;
	/**
	 * Hides the panel and refuses to open it.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Preferred side or corner of the trigger. The panel flips or shifts to stay in the viewport.
	 * @default 'bottom'
	 */
	placement?: FloatingPlacement;
	/**
	 * Distance between the trigger and the panel, in pixels.
	 * @default 8
	 */
	offset?: number;
	/**
	 * Minimum distance between the panel and the viewport edge, in pixels.
	 * @default 8
	 */
	viewportPadding?: number;
	/**
	 * Moves focus into the panel when it opens from the trigger: to its `[autofocus]` element, else its first focusable element, else the panel.
	 * @default true
	 */
	autoFocus?: boolean;
	/**
	 * Closes the panel on Escape; focus returns to the trigger.
	 * @default true
	 */
	closeOnEscape?: boolean;
	/**
	 * Closes the panel when a pointer press lands outside it or focus moves to an element outside the panel and the trigger. A press on the trigger is left to the trigger's own handler, so it toggles. Off, neither closes it.
	 * @default true
	 */
	closeOnOutside?: boolean;
	/** Called after the user or the snippets' controls change `open`; not called when the parent changes it. */
	onopenchange?: (event: PopoverOpenChangeEvent) => void;
};
