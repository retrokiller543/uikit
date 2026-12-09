import type { Attachment } from '../attachment.js';

/** Options for {@link createHoverIntent}. Delay and pointer type options are read once when the controller is created. */
export type HoverIntentOptions = {
	/** Called when the interaction opens, after `openDelay` or from `show()`. Not called while already open. */
	onOpen: () => void;
	/** Called when the interaction closes, after `closeDelay` or from `hide()`. Only called if it was open. */
	onClose: () => void;
	/** Delay before opening after pointer entry, in milliseconds. @default 150 */
	openDelay?: number;
	/** Delay before closing after pointer and focus leave every attached region. @default 100 */
	closeDelay?: number;
	/** Keeps the interaction open while focus is within an attached region. @default true */
	includeFocus?: boolean;
	/** Pointer types allowed to activate hover intent. @default ['mouse', 'pen'] */
	pointerTypes?: readonly string[];
	/** Prevents opening while true, by pointer, focus or `show()`. Read live, so it can change over time; closing is still allowed. @default false */
	disabled?: boolean;
};

/** Controller returned by {@link createHoverIntent}. */
export type HoverIntentController = {
	/** Attach to the element that begins the hover interaction. */
	trigger: Attachment<HTMLElement>;
	/** Attach to interactive content that should participate in pointer and focus handoff. */
	content: Attachment<HTMLElement>;
	/** Whether the interaction is currently open. Updated synchronously before `onOpen` and `onClose` run. */
	readonly open: boolean;
	/** Opens immediately, skipping `openDelay` and cancelling any pending timers. Does nothing when disabled, destroyed or already open. */
	show(): void;
	/** Closes immediately, skipping `closeDelay` and cancelling pending timers, even if the pointer or focus is still inside a region. Does nothing when not open. */
	hide(): void;
	/** Closes if open, clears timers and detaches all regions. Later attachments do nothing and `show()` is ignored. Safe to call more than once. */
	destroy(): void;
};

/** Tracking state for one attached trigger or content element. */
type Region = {
	/** True while an allowed pointer is inside the region. */
	pointer: boolean;
	/** True while focus is inside the region. */
	focus: boolean;
};

/**
 * Creates a delayed hover and focus controller for tooltips, hover cards and similar layers.
 *
 * Attach `trigger` to the element that starts the interaction and `content` to the layer that
 * should stay open while hovered or focused. Moving between them keeps it open as long as the
 * pointer or focus re-enters within `closeDelay`. It opens after `openDelay` once any region is
 * hovered or focused, and closes `closeDelay` after every region is left. Removing an attached
 * element also schedules a close check. Call `destroy()` when finished.
 */
export function createHoverIntent(options: HoverIntentOptions): HoverIntentController {
	const openDelay = Math.max(0, options.openDelay ?? 150);
	const closeDelay = Math.max(0, options.closeDelay ?? 100);
	const includeFocus = options.includeFocus ?? true;
	const pointerTypes = new Set(options.pointerTypes ?? ['mouse', 'pen']);
	const regions = new Set<Region>();

	let open = false;
	let destroyed = false;
	let openTimer: ReturnType<typeof setTimeout> | undefined;
	let closeTimer: ReturnType<typeof setTimeout> | undefined;

	function clearOpenTimer(): void {
		if (openTimer === undefined) return;

		clearTimeout(openTimer);
		openTimer = undefined;
	}

	function clearCloseTimer(): void {
		if (closeTimer === undefined) return;

		clearTimeout(closeTimer);
		closeTimer = undefined;
	}

	function active(): boolean {
		return [...regions].some((region) => region.pointer || region.focus);
	}

	function show(): void {
		clearOpenTimer();
		clearCloseTimer();

		if (destroyed || options.disabled || open) return;

		open = true;
		options.onOpen();
	}

	function hide(): void {
		clearOpenTimer();
		clearCloseTimer();

		if (!open) return;

		open = false;
		options.onClose();
	}

	function scheduleOpen(): void {
		clearCloseTimer();

		if (destroyed || options.disabled || open || openTimer !== undefined) return;

		openTimer = setTimeout(() => {
			openTimer = undefined;

			if (active()) show();
		}, openDelay);
	}

	function scheduleClose(): void {
		clearOpenTimer();

		if (active() || !open || closeTimer !== undefined) return;

		closeTimer = setTimeout(() => {
			closeTimer = undefined;

			if (!active()) hide();
		}, closeDelay);
	}

	function attachment(element: HTMLElement): () => void {
		if (destroyed) return () => {};

		const region: Region = { pointer: false, focus: false };
		regions.add(region);

		const handlePointerEnter = (event: PointerEvent) => {
			if (event.pointerType && !pointerTypes.has(event.pointerType)) return;

			region.pointer = true;
			scheduleOpen();
		};
		const handlePointerLeave = (event: PointerEvent) => {
			if (event.pointerType && !pointerTypes.has(event.pointerType)) return;

			region.pointer = false;
			scheduleClose();
		};
		const handleFocusIn = () => {
			region.focus = true;
			scheduleOpen();
		};
		const handleFocusOut = (event: FocusEvent) => {
			if (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return;

			region.focus = false;
			scheduleClose();
		};

		element.addEventListener('pointerenter', handlePointerEnter);
		element.addEventListener('pointerleave', handlePointerLeave);

		if (includeFocus) {
			element.addEventListener('focusin', handleFocusIn);
			element.addEventListener('focusout', handleFocusOut);
		}

		return () => {
			element.removeEventListener('pointerenter', handlePointerEnter);
			element.removeEventListener('pointerleave', handlePointerLeave);
			element.removeEventListener('focusin', handleFocusIn);
			element.removeEventListener('focusout', handleFocusOut);
			regions.delete(region);
			scheduleClose();
		};
	}

	return {
		trigger: attachment,
		content: attachment,
		get open() {
			return open;
		},
		show,
		hide,
		destroy() {
			if (destroyed) return;

			destroyed = true;
			regions.clear();
			hide();
		}
	};
}
