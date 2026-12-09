import type { Attachment } from '../../attachment.js';

export type Point = { x: number; y: number };

export type DragCoordinates = {
	viewport: Point;
	page: Point;
	local?: Point;
};

export type DragSession<Data = unknown> = {
	pointerId: number;
	data: Data;
	origin: Point;
	previous: Point;
	current: Point;
	delta: Point;
	totalDelta: Point;
	startedAt: number;
};

export type DragEvent<Data = unknown> = {
	data: Data;
	session: DragSession<Data>;
	coordinates: DragCoordinates;
	rawMovement: Point;
	movement: Point;
	source: HTMLElement;
	target: HTMLElement;
	originalEvent: PointerEvent;
};

export type DragModifier<Data = unknown> = (context: {
	session: DragSession<Data>;
	proposed: Point;
	targetRect: DOMRect;
	surfaceRect?: DOMRect;
}) => Point;

export type DragActivation = {
	distance: number;
};

export type DraggableOptions<Data = unknown> = {
	data?: Data | (() => Data);
	activation?: DragActivation | (() => DragActivation);
	surface?: () => HTMLElement | undefined;
	modifiers?: readonly DragModifier<Data>[];
	disabled?: boolean | (() => boolean);
	/** Pointer types allowed to begin this drag. All pointer types are allowed by default. */
	pointerTypes?: readonly string[] | (() => readonly string[] | undefined);
	/** Prevents native pointer focus while preserving the eventual click when no drag starts. */
	preventFocusOnPointerDown?: boolean | (() => boolean);
	onStart?: (event: DragEvent<Data>) => void;
	onMove?: (event: DragEvent<Data>) => void;
	onEnd?: (event: DragEvent<Data>) => void;
	onCancel?: (event: DragEvent<Data>) => void;
};

export type DraggableController = {
	target: Attachment<HTMLElement>;
	/** Registers the manipulated element without making it a pointer source. */
	targetOnly: Attachment<HTMLElement>;
	handle: Attachment<HTMLElement>;
	cancel(): void;
	destroy(): void;
};
