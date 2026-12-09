import type { Point } from '@tosic/uikit-core/attachments';
import type { Attachment } from 'svelte/attachments';

export type SortableId = string | number;
export type SortableOrientation = 'horizontal' | 'vertical';
export type SortableLayout = 'linear' | 'wrapped';
export type SortableInput = 'pointer' | 'keyboard';
export type SortableVisual = 'default' | 'none';
export type SortableAutoScrollOptions = {
	/** Distance from the zone edge that starts scrolling. @default 32 */
	edge?: number;
	/** Maximum pixels scrolled per animation frame. @default 18 */
	maxSpeed?: number;
};

export type ReorderIntent<Id extends SortableId> = {
	activeId: Id;
	fromIndex: number;
	toIndex: number;
	beforeId?: Id;
	afterId?: Id;
};

export type OrderMutation<Id extends SortableId> = (
	intent: ReorderIntent<Id>
) => void | Promise<unknown>;

export type OrderControllerOptions<Id extends SortableId> = {
	items: () => readonly Id[];
	move: OrderMutation<Id>;
};

export type OrderController<Id extends SortableId> = {
	readonly ids: readonly Id[];
	readonly pending: boolean;
	readonly error: unknown;
	move(activeId: Id, toIndex: number): Promise<void>;
	intent(activeId: Id, toIndex: number): ReorderIntent<Id>;
};

export type SortableVisualState<Id extends SortableId> = {
	input: SortableInput;
	activeId: Id;
	activeElement: HTMLElement;
	activeRect: DOMRectReadOnly;
	intent: ReorderIntent<Id>;
	movement: Point;
	rects: ReadonlyMap<Id, DOMRectReadOnly>;
	offsets: ReadonlyMap<Id, Point>;
};

export type SortableVisualChange<Id extends SortableId> =
	| {
			phase: 'active';
			reason: 'start' | 'move' | 'preview';
			state: SortableVisualState<Id>;
	  }
	| {
			phase: 'idle';
			reason: 'drop' | 'cancel' | 'destroyed' | 'item-detached' | 'zone-detached';
			previous: SortableVisualState<Id>;
	  };

export type SortableOptions<Id extends SortableId> = {
	order: OrderController<Id>;
	orientation?: SortableOrientation | (() => SortableOrientation);
	/** Uses two-dimensional collision and slot projection for wrapped rows such as CSS Grid. */
	layout?: SortableLayout | (() => SortableLayout);
	activationDistance?: number | (() => number);
	disabled?: boolean | (() => boolean);
	canDrag?: (id: Id) => boolean;
	preventFocusOnPointerDown?: boolean | (() => boolean);
	pointerTypes?: readonly string[] | (() => readonly string[] | undefined);
	/** Edge-scrolls an overflowing zone during pointer drag. */
	autoScroll?: boolean | SortableAutoScrollOptions | (() => boolean | SortableAutoScrollOptions);
	label?: (id: Id) => string;
	/** Applies the bundled lift/displacement presentation. State hooks remain available with `none`. */
	visual?: SortableVisual | (() => SortableVisual);
	onPreview?: (intent: ReorderIntent<Id>) => void;
	onVisualChange?: (change: SortableVisualChange<Id>) => void;
	onError?: (error: unknown, intent: ReorderIntent<Id>) => void;
};

export type SortableItemOptions = {
	/** Makes the item itself a pointer drag source when no handle exists. @default true */
	pointer?: boolean;
	/** Adds generic pickup/drop keyboard handling. @default true */
	keyboard?: boolean;
};

export type SortableHandleOptions = {
	/** Makes the handle a pointer drag source. @default true */
	pointer?: boolean;
	/** Adds generic pickup/drop keyboard handling. @default true */
	keyboard?: boolean;
};

export type SortableController<Id extends SortableId> = {
	readonly disabled: boolean;
	zone: Attachment<HTMLElement>;
	/** Registers item geometry and acts as the drag surface when no handle is attached. */
	item(id: Id, options?: SortableItemOptions): Attachment<HTMLElement>;
	/** Optionally transfers pointer and keyboard drag activation from the item to this element. */
	handle(id: Id, options?: SortableHandleOptions): Attachment<HTMLElement>;
	move(id: Id, offset: number): Promise<void>;
	cancel(): void;
	destroy(): void;
};
