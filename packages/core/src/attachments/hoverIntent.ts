import type { Attachment } from '../attachment.js';

export type HoverIntentOptions = {
	onOpen: () => void;
	onClose: () => void;
	/** Delay before opening after pointer entry, in milliseconds. @default 150 */
	openDelay?: number;
	/** Delay before closing after pointer and focus leave every attached region. @default 100 */
	closeDelay?: number;
	/** Keeps the interaction open while focus is within an attached region. @default true */
	includeFocus?: boolean;
	/** Pointer types allowed to activate hover intent. @default ['mouse', 'pen'] */
	pointerTypes?: readonly string[];
	disabled?: boolean;
};

export type HoverIntentController = {
	/** Attach to the element that begins the hover interaction. */
	trigger: Attachment<HTMLElement>;
	/** Attach to interactive content that should participate in pointer and focus handoff. */
	content: Attachment<HTMLElement>;
	readonly open: boolean;
	show(): void;
	hide(): void;
	destroy(): void;
};

type Region = {
	pointer: boolean;
	focus: boolean;
};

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
