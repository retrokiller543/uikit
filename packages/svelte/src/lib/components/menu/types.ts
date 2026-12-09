import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import type { CollectionItemState, DataDrivenAuthoring } from '../../authoring.js';
import type { FloatingPlacement } from '../../floating/index.js';

/** One action of a {@link Menu}. Extra members are kept and reach the `item` snippet and `onselect`. */
export type MenuItem = {
	/** Identity of the item, passed to `onselect`. Unique within the menu and non-empty. */
	value: string;
	/** Visible text of the item, and the text typeahead matches, unless the `item` snippet renders it. */
	label: string;
	/** Extra words typeahead matches besides the label. */
	keywords?: readonly string[];
	/** Makes the item inert: it stays focusable and in the typeahead order, but cannot be selected. @default false */
	disabled?: boolean;
	/** Look hint exposed as `data-variant`; a theme styles `danger` as destructive. @default 'default' */
	variant?: 'default' | 'danger';
	/** Not available: an item is told apart from a group or separator by having no `type`. */
	type?: never;
};

/** A line between sections of a {@link Menu}. */
export type MenuSeparator = {
	/** Marks the entry as a separator. */
	type: 'separator';
};

/** A named set of items in a {@link Menu}. */
export type MenuGroup<Item extends MenuItem = MenuItem> = {
	/** Marks the entry as a group. */
	type: 'group';
	/** Visible name of the group; it also names the `role="group"` element. */
	label: string;
	/** The items of the group. */
	items: readonly Item[];
};

/** One entry of {@link MenuProps.items}: an item, a separator or a group of items. */
export type MenuEntry<Item extends MenuItem = MenuItem> = Item | MenuSeparator | MenuGroup<Item>;

/** What the `item` snippet receives about the item it renders. */
export type MenuItemState = CollectionItemState;

/** What caused the menu to open or close. */
export type MenuOpenChangeSource = 'trigger' | 'keyboard' | 'select' | 'escape' | 'tab' | 'outside';

/** How an item was activated. */
export type MenuSelectSource = 'pointer' | 'keyboard';

/** Passed to `onopenchange` when the user opens or closes the menu. */
export interface MenuOpenChangeEvent {
	/** The new state. */
	readonly open: boolean;
	/** What caused the change. */
	readonly source: MenuOpenChangeSource;
	/** The element the menu is attached to. */
	readonly currentTarget: HTMLElement;
}

/** Passed to `onselect` when an enabled item is activated. */
export interface MenuSelectEvent<Item extends MenuItem = MenuItem> {
	/** The item that was activated. */
	readonly item: Item;
	/** Whether it was activated with the pointer or the keyboard. */
	readonly source: MenuSelectSource;
	/** The item's button. */
	readonly currentTarget: HTMLButtonElement;
	/** True once `preventDefault()` has been called. */
	readonly defaultPrevented: boolean;
	/** Keeps the menu open after this selection, whatever `closeOnSelect` says. */
	preventDefault(): void;
}

/** What the `trigger` snippet of a {@link Menu} receives. */
export type MenuTriggerState = {
	/**
	 * Attach it to the button that opens the menu: `<button {@attach attachment}>`. It adds
	 * `aria-haspopup`, `aria-expanded` and `aria-controls`, opens the menu on click and on ArrowDown
	 * or ArrowUp, and names the menu after the button.
	 */
	attachment: Attachment<HTMLElement>;
	/** True while the menu is open. */
	readonly open: boolean;
};

/**
 * The behaviour every item reads. Kept apart from `items` so compound items could feed the same
 * model later.
 */
export type MenuModel<Item extends MenuItem = MenuItem> = {
	/** Value of the item that holds focus, if any. */
	readonly active: string | undefined;
	/** Whether `value` is the item that holds focus. */
	isActive(value: string): boolean;
	/** Registers the element of an item, so the model can move focus to it. Returns the cleanup. */
	register(value: string, element: HTMLButtonElement): () => void;
	/** Moves focus to the item, and scrolls it into view unless `scroll` is false (pointer focus). */
	focus(value: string, scroll?: boolean): void;
	/** Marks the item as the one that holds focus, without moving it. */
	activate(value: string): void;
	/** Activates the item unless it is disabled. */
	select(item: Item, source: MenuSelectSource, element: HTMLButtonElement): void;
};

/**
 * Props of {@link Menu}. `class` and every other attribute go to the `role="menu"` element, which
 * is rendered in place, right after the trigger, as a native popover in the top layer.
 */
export type MenuProps<Item extends MenuItem = MenuItem> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'onselect' | 'id'
> &
	DataDrivenAuthoring<
		{
			/** The entries to render: items, separators and groups of items. Items are keyed by `value`. */
			items: readonly MenuEntry<Item>[];
		},
		{
			/**
			 * Renders the content of an item, given the item and its state. It renders inside the item's
			 * button, so it must not contain interactive content.
			 */
			item?: Snippet<[Item, MenuItemState]>;
		}
	> & {
		/** Renders the button that opens the menu. Attach the `attachment` it receives to that button. */
		trigger: Snippet<[MenuTriggerState]>;
		/** Id of the `role="menu"` element, for `aria-controls`. @default a generated unique id */
		id?: string;
		/** Bindable disclosure state. @default false */
		open?: boolean;
		/** Prevents the menu from opening, and closes it if it is open. Does not disable the trigger. @default false */
		disabled?: boolean;
		/** Preferred side or corner of the trigger; the menu flips to stay in view. @default 'bottom' */
		placement?: FloatingPlacement;
		/** Distance between trigger and menu, in pixels. @default 8 */
		offset?: number;
		/** Closes the menu after an item is selected, unless `preventDefault()` was called. @default true */
		closeOnSelect?: boolean;
		/** Called when the user opens or closes the menu, not when `open` is changed from outside. */
		onopenchange?: (event: MenuOpenChangeEvent) => void;
		/** Called when an enabled item is activated, before the menu closes. */
		onselect?: (event: MenuSelectEvent<Item>) => void;
	};
