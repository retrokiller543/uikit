import type { Attachment } from '../../attachment.js';

/** A position or offset in CSS pixels. */
export type Point = {
	/** Horizontal component, increasing to the right. */
	x: number;
	/** Vertical component, increasing downwards. */
	y: number;
};

/** Kind of device that a pointer event comes from, as in `PointerEvent.pointerType`. */
export type PointerType = 'mouse' | 'touch' | 'pen';

/** Pointer position in the coordinate spaces a drag handler may need. */
export type DragCoordinates = {
	/** Pointer position relative to the viewport (`clientX`/`clientY`). */
	viewport: Point;
	/** Pointer position relative to the document (`pageX`/`pageY`). */
	page: Point;
	/** Pointer position relative to the top-left of the `surface` element. Only set when `DraggableOptions.surface` returns an element. */
	local?: Point;
};

/** State of the drag in progress, created when the activation distance is passed. Mutated in place as the pointer moves. */
export type DragSession<Data = unknown> = {
	/** `pointerId` of the pointer driving the drag. Other pointers are ignored. */
	pointerId: number;
	/** The resolved `DraggableOptions.data`, read once when the drag starts. */
	data: Data;
	/** Viewport position of the pointer at pointer down. Because the drag only starts after the activation distance, the first `totalDelta` already includes that distance. */
	origin: Point;
	/** Viewport position at the previous move event. Equals `origin` on the first event. */
	previous: Point;
	/** Viewport position at the latest pointer event. */
	current: Point;
	/** Movement since the previous event. */
	delta: Point;
	/** Movement since `origin`, before modifiers. */
	totalDelta: Point;
	/** `performance.now()` timestamp, in milliseconds, when the drag started. */
	startedAt: number;
};

/** Payload passed to the `onStart`, `onMove`, `onEnd` and `onCancel` callbacks. */
export type DragEvent<Data = unknown> = {
	/** The resolved drag data; same as `session.data`. */
	data: Data;
	/** The live session. The same object is reused for the whole drag, so copy values you need to keep. */
	session: DragSession<Data>;
	/** Current pointer position in viewport, page and surface-local space. */
	coordinates: DragCoordinates;
	/** Total movement from the drag origin, before modifiers (`session.totalDelta`). */
	rawMovement: Point;
	/** Total movement from the drag origin after every modifier has run, in order. Apply this to the target, e.g. as a translate. */
	movement: Point;
	/** The element that received the pointer: the handle, or the target itself when there are no handles. */
	source: HTMLElement;
	/** The element being dragged, registered with `controller.target` or `targetOnly`. */
	target: HTMLElement;
	/** The pointer event that triggered this callback. */
	originalEvent: PointerEvent;
};

/**
 * Transforms the proposed movement of a drag. Modifiers run in array order, each receiving the
 * previous one's result as `proposed` (the first receives the raw movement), and the final result
 * becomes `DragEvent.movement`. Return a new `Point`; do not mutate `proposed`.
 */
export type DragModifier<Data = unknown> = (context: {
	/** The live drag session. */
	session: DragSession<Data>;
	/** Movement from the drag origin proposed so far, in CSS pixels. */
	proposed: Point;
	/** Bounding rectangle of the target measured when the drag started. */
	targetRect: DOMRect;
	/** Bounding rectangle of the surface (or the target's parent) measured when the drag started. */
	surfaceRect?: DOMRect;
}) => Point;

/** When a pointer press turns into a drag. Create one with {@link distance}. */
export type DragActivation = {
	/** Pointer travel in CSS pixels required before the drag starts. When no activation is given the threshold is 5. */
	distance: number;
};

/** Options for {@link createDraggable}. Options marked as functions are re-read on every use, so pass a getter to make them reactive. */
export type DraggableOptions<Data = unknown> = {
	/** Arbitrary data exposed on every drag event as `data` and `session.data`. A function is called once when a drag starts. */
	data?: Data | (() => Data);
	/** Distance the pointer must travel before a drag starts, from `distance()`. A function is read at each pointer move before the drag starts. @default distance(5) */
	activation?: DragActivation | (() => DragActivation);
	/** Returns the element that defines the drag area. It supplies `coordinates.local` and the bounds for `restrictToParent` and `snapToGridInParent`; when it returns nothing the target's parent element is used for bounds and `local` is omitted. */
	surface?: () => HTMLElement | undefined;
	/** Modifiers applied in order to compute `DragEvent.movement` from the raw movement. @default [] */
	modifiers?: readonly DragModifier<Data>[];
	/** Prevents new drags from starting while true. Checked on pointer down; a drag already in progress is not cancelled. A function is read on each pointer down. @default false */
	disabled?: boolean | (() => boolean);
	/**
	 * Pointer types allowed to begin this drag. All pointer types are allowed by default. A function
	 * receives the source element (the handle, or the target itself) and is read on each pointer down,
	 * and when a source is attached to decide whether it needs `touch-action: none`.
	 */
	pointerTypes?:
		readonly PointerType[] | ((source: HTMLElement) => readonly PointerType[] | undefined);
	/** Prevents native pointer focus while preserving the eventual click when no drag starts. @default false */
	preventFocusOnPointerDown?: boolean | (() => boolean);
	/** Called once when the activation distance is passed, before the first `onMove`. If it throws, the drag is reset and the error is rethrown. */
	onStart?: (event: DragEvent<Data>) => void;
	/** Called on every pointer move during a drag, including the move that starts it. Calls `preventDefault()` on the pointer event. If it throws, the drag is reset and the error is rethrown. */
	onMove?: (event: DragEvent<Data>) => void;
	/** Called when the pointer is released after a drag started. The click that follows the release is suppressed. Not called when the pointer never passed the activation distance. */
	onEnd?: (event: DragEvent<Data>) => void;
	/** Called when a started drag is aborted: `pointercancel`, lost pointer capture, or the source element detaching mid-drag. `controller.cancel()` does not call it. */
	onCancel?: (event: DragEvent<Data>) => void;
};

/** Handle returned by {@link createDraggable}. Attach `target` (and optionally `handle`) to elements with `{@attach}`. */
export type DraggableController = {
	/** Registers the element being dragged and marks it `data-ui-draggable`. With no `handle` attached the whole target starts drags, except from interactive descendants such as buttons and inputs. While it is a pointer source that `pointerTypes` lets touch start, it gets inline `touch-action: none` (restored when it stops being one), so touch drags are not claimed by scrolling or zooming. While dragging it gets `data-ui-dragging`. Only one target is tracked at a time. */
	target: Attachment<HTMLElement>;
	/** Registers the manipulated element without making it a pointer source. */
	targetOnly: Attachment<HTMLElement>;
	/** Registers an element that starts drags (marked `data-ui-drag-handle`). While at least one handle is attached the target itself no longer starts drags. Handles may be attached before or after the target. A handle gets inline `touch-action: none` while attached, so it cannot be used to scroll or zoom by touch, unless `pointerTypes` excludes touch. */
	handle: Attachment<HTMLElement>;
	/** Silently abandons a drag in progress: clears dragging state and releases pointer capture without calling `onEnd` or `onCancel`. Does nothing when idle. */
	cancel(): void;
	/** Cancels any drag, detaches all listeners and makes the controller inert. It cannot be reused; create a new one. Safe to call more than once. */
	destroy(): void;
};
