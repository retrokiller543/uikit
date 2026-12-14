import type { Point, PointerType } from '@tosic/uikit-core/attachments';
import type { Attachment } from 'svelte/attachments';

/** Stable identity of a sortable item. Must be unique within one sortable and not change when items reorder. */
export type SortableId = string | number;
/** Axis along which items are laid out; decides which arrow keys step an item (horizontal lists reverse them under right-to-left writing) and which axis auto-scroll follows. */
export type SortableOrientation = 'horizontal' | 'vertical';
/**
 * `linear` is a single row or column; `wrapped` is a multi-row layout such as CSS Grid or flex-wrap,
 * where the drop slot is the nearest item edge in two dimensions.
 */
export type SortableLayout = 'linear' | 'wrapped';
/** Device that started the current drag: a pointer drag or a keyboard pickup. */
export type SortableInput = 'pointer' | 'keyboard';
/** `default` applies the bundled structural displacement (items translate to their projected slot); `none` leaves all presentation to you. */
export type SortableVisual = 'default' | 'none';
/** Tuning for edge auto-scroll of the zone during a pointer drag. */
export type SortableAutoScrollOptions = {
	/** Distance from the zone edge, in pixels, that starts scrolling. Speed ramps up toward the edge. @default 32 */
	edge?: number;
	/** Maximum pixels scrolled per animation frame. @default 18 */
	maxSpeed?: number;
};

/**
 * A requested move of one item, expressed against stable ids. Indexes refer to the list as it
 * is now (`fromIndex`) and as it will be after the move (`toIndex`).
 */
export type ReorderIntent<Id extends SortableId> = {
	/** The item being moved. */
	activeId: Id;
	/** Current index of the item in the ordered list. */
	fromIndex: number;
	/** Index the item will have after the move, clamped into the list bounds. */
	toIndex: number;
	/** The item that will directly follow the moved one; undefined when it lands last. */
	beforeId?: Id;
	/** The item that will directly precede the moved one; undefined when it lands first. */
	afterId?: Id;
};

/**
 * Applies a reorder to your data, synchronously or by returning a promise. A rejection or throw
 * is reported as the order's `error` and, for sortable gestures, to `onError`.
 */
export type OrderMutation<Id extends SortableId> = (
	intent: ReorderIntent<Id>
) => void | Promise<unknown>;

/** Options for {@link createOrderController}. */
export type OrderControllerOptions<Id extends SortableId> = {
	/** Reads the current ids in display order. Called on every access, so it may read reactive state. */
	items: () => readonly Id[];
	/** Applies a move to your data. The controller never changes the list itself; `items` must reflect the result. */
	move: OrderMutation<Id>;
};

/**
 * Bridges a sortable to your data: exposes the ordered ids, turns a requested move into a
 * `ReorderIntent`, runs your mutation and tracks its pending and error state.
 */
export type OrderController<Id extends SortableId> = {
	/** Current ids in display order, as returned by `items`. */
	readonly ids: readonly Id[];
	/** True while a `move` mutation is in flight. Reactive; sortable gestures are disabled while it is true. */
	readonly pending: boolean;
	/** The error from the last failed `move`, cleared when the next move starts. Reactive. */
	readonly error: unknown;
	/**
	 * Moves an item to `toIndex` (the index it will have afterwards, clamped to the list) by
	 * calling your mutation, then resolves. Resolves without calling it when the index is
	 * unchanged. Rejects with the mutation's error, and throws if the id is unknown or another move is pending.
	 */
	move(activeId: Id, toIndex: number): Promise<void>;
	/** Computes the `ReorderIntent` for moving an item without applying it. Throws if the id is unknown. */
	intent(activeId: Id, toIndex: number): ReorderIntent<Id>;
};

/** Snapshot of an in-progress drag, passed to `onVisualChange` so you can render your own presentation. */
export type SortableVisualState<Id extends SortableId> = {
	/** Whether the drag was started by pointer or keyboard. */
	input: SortableInput;
	/** The item being dragged. */
	activeId: Id;
	/** The dragged item's element. */
	activeElement: HTMLElement;
	/** The dragged item's viewport rectangle, captured at drag start and, in a pointer drag, adjusted for any scrolling since. */
	activeRect: DOMRectReadOnly;
	/** Where the item would land if dropped now. */
	intent: ReorderIntent<Id>;
	/** How far the dragged item has to move to stay under the pointer, in pixels: pointer travel plus any scrolling since the drag started. Zero for keyboard drags. */
	movement: Point;
	/** Viewport rectangles of the registered items, captured at drag start and, in a pointer drag, adjusted for any scrolling since. */
	rects: ReadonlyMap<Id, DOMRectReadOnly>;
	/** Pixel translation to apply to each item so the list looks reordered; the active item's offset equals `movement`. */
	offsets: ReadonlyMap<Id, Point>;
};

/**
 * Reported to `onVisualChange`. `active` fires when a drag starts and on every update; `idle`
 * fires once when it ends, with the last state, and says why it ended.
 */
export type SortableVisualChange<Id extends SortableId> =
	| {
			/** A drag is in progress. */
			phase: 'active';
			/** `start` on pickup, `move` for pointer movement and scrolling, `preview` for keyboard steps. */
			reason: 'start' | 'move' | 'preview';
			/** The drag as it is now. */
			state: SortableVisualState<Id>;
	  }
	| {
			/** The drag has ended. */
			phase: 'idle';
			/**
			 * `drop` on commit (fires before your mutation runs), `cancel` for Escape, `cancel()`, a
			 * lost pointer or another drag starting, `destroyed`, or `item-detached` / `zone-detached`
			 * when the active item or zone left the DOM.
			 */
			reason: 'drop' | 'cancel' | 'destroyed' | 'item-detached' | 'zone-detached';
			/** The last state of the drag that ended. */
			previous: SortableVisualState<Id>;
	  };

/** The place of an item as screen reader announcements state it: "Position 12 of 40". */
export type SortableAnnouncedPosition = {
	/** Position in the whole list, counted from 1. */
	position: number;
	/** Number of items in the whole list. */
	total: number;
};

/** Options for {@link createSortable}. Options typed as `T | (() => T)` accept a getter and are re-read on each use. */
export type SortableOptions<Id extends SortableId> = {
	/** Supplies the ordered ids and applies moves. The sortable is disabled while `order.pending` is true. */
	order: OrderController<Id>;
	/** Axis of the list; also picks the arrow keys for keyboard sorting; horizontal lists reverse Left and Right under `dir="rtl"`. @default 'vertical' */
	orientation?: SortableOrientation | (() => SortableOrientation);
	/** Uses two-dimensional collision and slot projection for wrapped rows such as CSS Grid. @default 'linear' */
	layout?: SortableLayout | (() => SortableLayout);
	/** Pointer travel in pixels before a press becomes a drag. @default 5 */
	activationDistance?: number | (() => number);
	/** Turns off pointer and keyboard dragging while keeping the attachments in place. @default false */
	disabled?: boolean | (() => boolean);
	/** Return false to make an item undraggable (it still takes part in the layout and as a drop target). @default () => true */
	canDrag?: (id: Id) => boolean;
	/** Prevents native focus on pointer down so dragging does not steal focus; a press that never becomes a drag still produces its click. @default false */
	preventFocusOnPointerDown?: boolean | (() => boolean);
	/**
	 * Pointer types (`'mouse'`, `'touch'`, `'pen'`) allowed to start a drag; a handle can set its own.
	 * A drag source that takes touch gets `touch-action: none`, one that does not keeps scrolling by
	 * touch. A getter is read on each pointer down, and for `touch-action` when the source is attached.
	 * @default every pointer type
	 */
	pointerTypes?: readonly PointerType[] | (() => readonly PointerType[] | undefined);
	/** Edge-scrolls an overflowing zone during pointer drag. `true` uses the default tuning. @default false */
	autoScroll?: boolean | SortableAutoScrollOptions | (() => boolean | SortableAutoScrollOptions);
	/** Human-readable name of an item, used for the handle's "Move …" label and screen reader announcements. @default String(id) */
	label?: (id: Id) => string;
	/**
	 * Maps an index in `order.ids` to the position and total that screen reader announcements state.
	 * Use it when the sortable holds only part of a longer list, such as one page:
	 * `(index) => ({ position: pageStart + index + 1, total })`.
	 * @default (index) => ({ position: index + 1, total: order.ids.length })
	 */
	announcedPosition?: (index: number) => SortableAnnouncedPosition;
	/** Applies the bundled lift/displacement presentation. State hooks remain available with `none`. @default 'default' */
	visual?: SortableVisual | (() => SortableVisual);
	/** Called when a drag starts and each time the previewed landing position is recomputed (pointer move, keyboard step), before anything is committed. */
	onPreview?: (intent: ReorderIntent<Id>) => void;
	/** Called with the full drag state when a drag starts, updates and ends. Use it to drive custom visuals. */
	onVisualChange?: (change: SortableVisualChange<Id>) => void;
	/** Called when committing a drop fails (the mutation threw or rejected). Moves started with `move()` reject instead. */
	onError?: (error: unknown, intent: ReorderIntent<Id>) => void;
};

/** Options for `SortableController.item`. */
export type SortableItemOptions = {
	/** Makes the item itself a pointer drag source when no handle exists. @default true */
	pointer?: boolean;
	/** Adds generic pickup/drop keyboard handling. @default true */
	keyboard?: boolean;
};

/** Options for `SortableController.handle`. */
export type SortableHandleOptions = {
	/** Makes the handle a pointer drag source. @default true */
	pointer?: boolean;
	/**
	 * Pointer types that may start a drag from this handle, instead of the sortable's `pointerTypes`.
	 * A getter is read at the same moments as that option; undefined falls back to it.
	 * @default the sortable's `pointerTypes`
	 */
	pointerTypes?: readonly PointerType[] | (() => readonly PointerType[] | undefined);
	/** Adds generic pickup/drop keyboard handling. @default true */
	keyboard?: boolean;
};

/**
 * Controller returned by {@link createSortable}. Attach `zone` to the list container, `item(id)`
 * to each item and optionally `handle(id)` inside it.
 */
export type SortableController<Id extends SortableId> = {
	/** True when sorting is disabled, either by the `disabled` option or because `order` has a move pending. */
	readonly disabled: boolean;
	/**
	 * Attach to the list container. Marks it as the sortable zone, bounds the drag, hosts the
	 * screen reader live region (inserted after it) and receives the drag state attributes.
	 */
	zone: Attachment<HTMLElement>;
	/** Registers item geometry and acts as the drag surface when no handle is attached. Attaching a second element with an id that is already registered throws. */
	item(id: Id, options?: SortableItemOptions): Attachment<HTMLElement>;
	/** Optionally transfers pointer and keyboard drag activation from the item to this element. */
	handle(id: Id, options?: SortableHandleOptions): Attachment<HTMLElement>;
	/**
	 * Moves an item by a relative number of positions (for example from a menu or button) through
	 * `order.move`, clamped to the list. Rejects like `order.move` does; unaffected by `disabled` and `canDrag`.
	 */
	move(id: Id, offset: number): Promise<void>;
	/** Cancels any active drag and restores items without moving anything. Ending a keyboard pickup is announced, as with Escape. */
	cancel(): void;
	/** Cancels any active drag and releases all registrations. Call when the sortable is no longer used. */
	destroy(): void;
};
