import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { CollectionItemState, DataDrivenAuthoring } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';

/** The axis the items line up on; it decides which arrow keys move between them. */
export type ToolbarOrientation = 'horizontal' | 'vertical';

/** One command button of a {@link Toolbar}. Extra members are kept and reach the snippets and `onselect`. */
export type ToolbarItem = {
	/** Identity of the item: the tab stop holds it and `onselect` reports it. Non-empty, not `NaN` and unique. */
	id: string | number;
	/** Visible text and accessible name of the button, unless the `item` snippet renders it. */
	label: string;
	/** Decorative icon shown beside the label. */
	icon?: Snippet;
	/** Takes the item out of focus and activation. @default false */
	disabled?: boolean;
	/** Leaves the item out of the markup and the keyboard order. @default false */
	hidden?: boolean;
	/** Shows the button's loading state, takes the item out of the tab order and activation, and leaves focus that is already on it in place. @default false */
	loading?: boolean;
};

/** What the `item` snippet receives about the item it renders. */
export type ToolbarItemState = CollectionItemState & {
	/** Position among the visible items. */
	index: number;
	/** Number of visible items. */
	count: number;
	/** True while the item shows its loading state. */
	loading: boolean;
};

/** Passed to `onselect` when an item is activated. */
export interface ToolbarSelectEvent<Item extends ToolbarItem = ToolbarItem> {
	/** Id of the activated item. */
	readonly id: Item['id'];
	/** The activated item. */
	readonly item: Item;
	/** The click behind the activation, which the keyboard's Enter and Space also produce. */
	readonly event: MouseEvent;
}

/** Which item an error passed to `onselecterror` came from. */
export interface ToolbarSelectErrorContext<Item extends ToolbarItem = ToolbarItem> {
	/** Id of the item whose `onselect` failed. */
	readonly id: Item['id'];
	/** The item whose `onselect` failed. */
	readonly item: Item;
}

/** The data a {@link Toolbar} renders. */
type ToolbarSource<Item extends ToolbarItem> = {
	/** The items, in order. Each id must be non-empty and unique; Toolbar throws otherwise. */
	items: readonly Item[];
};

/** How a {@link Toolbar} lets a consumer customize its presentation. */
type ToolbarTemplates<Item extends ToolbarItem> = {
	/** Renders an item's content inside its button in place of the label. */
	item?: Snippet<[Item, ToolbarItemState]>;
};

/**
 * Props of {@link Toolbar}: `items` is the data and an accessible name is required. `class` and
 * every other attribute go to the root element.
 */
export type ToolbarProps<Item extends ToolbarItem = ToolbarItem> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'onselect' | 'role' | 'aria-orientation' | 'aria-label' | 'aria-labelledby'
> &
	AccessibleName &
	DataDrivenAuthoring<ToolbarSource<Item>, ToolbarTemplates<Item>> & {
		/** The axis of the items, which decides the arrow keys. @default 'horizontal' */
		orientation?: ToolbarOrientation;
		/** Runs when an enabled item is activated. May return a promise. */
		onselect?: (event: ToolbarSelectEvent<NoInfer<Item>>) => void | Promise<void>;
		/** Receives what `onselect` throws or rejects with; nothing else breaks. Without it the error is reported to the window's `error` event. */
		onselecterror?: (error: unknown, context: ToolbarSelectErrorContext<NoInfer<Item>>) => void;
	};
