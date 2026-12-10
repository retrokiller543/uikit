import type { TabsItem } from './types.js';

/** What closed a tab: a press on its close target or the Delete key. */
export type TabsCloseSource = 'pointer' | 'keyboard';

/** Passed to `onclose`. Call `preventDefault()` to cancel; otherwise remove the item from `items`. */
export interface TabsCloseEvent<Item extends TabsItem = TabsItem> {
	/** Id of the item being closed. */
	readonly value: Item['id'];
	/** The item being closed. */
	readonly item: Item;
	/** The item before it in `items`, if any. */
	readonly beforeItem: Item | undefined;
	/** The item after it in `items`, if any. */
	readonly afterItem: Item | undefined;
	/** What closed the tab. */
	readonly source: TabsCloseSource;
	/** The `role="tab"` button of the item. */
	readonly tab: HTMLButtonElement;
	/** Whether `preventDefault()` was called. */
	readonly defaultPrevented: boolean;
	/** Cancels the close: Tabs keeps focus and selection where they are. */
	preventDefault(): void;
}

/** Which way a tab moves in the list. */
export type TabsReorderDirection = 'previous' | 'next';

/** What moved a tab: a drag, Alt+Shift+Arrow, or the reorder menu. */
export type TabsReorderSource = 'pointer' | 'keyboard' | 'menu';

/**
 * Reported to `onvisualchange` while a tab is dragged: `active` when the drag starts and on every
 * update, `idle` once when it ends and says why.
 */
export type TabsReorderVisualChange<Id extends string = string> =
	| {
			/** A drag is in progress. */
			phase: 'active';
			/** `start` on pickup, `move` for pointer movement and auto-scroll. */
			reason: 'start' | 'move' | 'preview';
			/** Id of the dragged item. */
			value: Id;
			/** Index of the dragged item in `items`. */
			fromIndex: number;
			/** Index it would have if dropped now. */
			toIndex: number;
			/** Pointer travel since the drag started, in pixels. */
			movement: { x: number; y: number };
	  }
	| {
			/** The drag has ended. */
			phase: 'idle';
			/** Why the drag ended: `drop` commits it, the others leave the order unchanged. */
			reason: 'drop' | 'cancel' | 'destroyed' | 'item-detached' | 'zone-detached';
			/** Id of the dragged item. */
			value: Id;
			/** Index of the dragged item in `items`. */
			fromIndex: number;
			/** Index it would have had. */
			toIndex: number;
	  };

/** Options of `reorderable`; `reorderable: true` alone moves tabs with the keyboard only. */
export type TabsReorderOptions<Id extends string = string> = {
	/**
	 * Adds dragging with the mouse or a pen: from a grip inside the tab (`handle`, which also adds
	 * the reorder menu) or from the whole tab (`tab`). Without it tabs move by keyboard only.
	 */
	pointer?: 'handle' | 'tab';
	/** Pointer travel in pixels before a press becomes a drag. @default 5 */
	activationDistance?: number;
	/** `default` applies the bundled displacement while dragging; `none` leaves it to you. @default 'default' */
	visual?: 'default' | 'none';
	/** Scrolls the overflowing tab list while a tab is dragged near its edge. @default true */
	autoScroll?: boolean;
	/** Called as a drag starts, updates and ends, so you can render your own presentation. */
	onvisualchange?: (change: TabsReorderVisualChange<Id>) => void;
};

/** Passed to `onreorder` and `onreordererror`. */
export interface TabsReorderEvent<Item extends TabsItem = TabsItem> {
	/** Id of the item being moved. */
	readonly value: Item['id'];
	/** The item being moved. */
	readonly item: Item;
	/** Its index in `items` now. */
	readonly fromIndex: number;
	/** The index it must have afterwards. */
	readonly toIndex: number;
	/** `next` when it moves toward the end. */
	readonly direction: TabsReorderDirection;
	/** What moved the tab. */
	readonly source: TabsReorderSource;
	/** The item that will precede it afterwards, if any. */
	readonly beforeItem: Item | undefined;
	/** The item that will follow it afterwards, if any. */
	readonly afterItem: Item | undefined;
	/** The `role="tab"` button of the item. */
	readonly tab: HTMLButtonElement;
}

/** `onclose`: required once an item is `closable: true`, optional otherwise. */
export type TabsCloseProps<Item extends TabsItem> = [Extract<Item, { closable: true }>] extends [
	never
]
	? {
			/** Called when the user closes a closable tab. Cancel with `preventDefault()`; otherwise remove the item. */
			onclose?: (event: TabsCloseEvent<NoInfer<Item>>) => void;
		}
	: {
			/** Called when the user closes a closable tab. Cancel with `preventDefault()`; otherwise remove the item. */
			onclose: (event: TabsCloseEvent<NoInfer<Item>>) => void;
		};

/** `reorderable` and its callbacks: `onreorder` is required once `reorderable` is set. */
export type TabsReorderProps<Item extends TabsItem> =
	| {
			/** Lets the user move tabs: Alt+Shift+Arrow, plus what the options add. */
			reorderable: true | TabsReorderOptions<Item['id']>;
			/**
			 * Applies the move to `items`, synchronously or by returning a promise. Tabs reports an error
			 * through `onreordererror` when the item is not at `toIndex` afterwards.
			 */
			onreorder: (event: TabsReorderEvent<NoInfer<Item>>) => void | Promise<unknown>;
			/** Called when `onreorder` threw, rejected, or left the item away from `toIndex`. */
			onreordererror?: (error: unknown, event: TabsReorderEvent<NoInfer<Item>>) => void;
	  }
	| {
			/** Tabs do not move. @default false */
			reorderable?: false;
			/** Not available unless `reorderable` is set. */
			onreorder?: never;
			/** Not available unless `reorderable` is set. */
			onreordererror?: never;
	  };
