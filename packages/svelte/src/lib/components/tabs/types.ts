import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring, SelectableItemState } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';
import type { TabsCloseProps, TabsReorderProps } from './edit-types.js';

/** The axis the tabs line up on; it decides which arrow keys move between them. */
export type TabsOrientation = 'horizontal' | 'vertical';

/** Whether the tab list comes before the panels (`start`) or after them (`end`). */
export type TabsPlacement = 'start' | 'end';

/** `automatic` selects a tab when it gets focus; `manual` waits for Enter, Space or a click. */
export type TabsActivation = 'automatic' | 'manual';

/**
 * Which panels are in the DOM: `always` all of them, the inactive ones hidden; `lazy` each panel
 * from its first selection on; `active` only the selected one.
 */
export type TabsPanelMount = 'always' | 'lazy' | 'active';

/** `content` sizes each tab to its label; `equal` shares the list's length out evenly. */
export type TabsSizing = 'content' | 'equal';

/** What selected a tab: a press, a key, or focus that came from elsewhere, such as a script. */
export type TabsChangeSource = 'pointer' | 'keyboard' | 'focus';

/** One tab and its panel. Extra members are kept and reach the snippets and `onchange`. */
export type TabsItem = {
	/** Identity of the tab: the selection holds it and the element ids derive from it. Non-empty and unique. */
	id: string;
	/** Visible text of the tab, unless the `label` snippet renders it. */
	label: string;
	/** Takes the tab out of focus and selection. @default false */
	disabled?: boolean;
	/**
	 * Adds a close target inside the tab and lets Delete close it. `onclose` is then required and
	 * removes the item from `items`. @default false
	 */
	closable?: boolean;
	/** Title of the close target. @default `Close ${label}` */
	closeLabel?: string;
	/** Title of the reorder grip. @default `Reorder ${label}` */
	reorderLabel?: string;
	/** Text of the reorder menu's first option. @default 'Move earlier' */
	reorderEarlierLabel?: string;
	/** Text of the reorder menu's second option. @default 'Move later' */
	reorderLaterLabel?: string;
};

/** What the `label` and `panel` snippets receive about the item they render. */
export type TabsItemState = Pick<SelectableItemState, 'selected' | 'disabled'> & {
	/** Position of the item in `items`. */
	index: number;
	/** Number of items. */
	count: number;
};

/** What the `actions` snippet receives. */
export type TabsActionsState<Item extends TabsItem = TabsItem> = {
	/** The items, in order. */
	items: readonly Item[];
	/** Id of the selected item; `undefined` when no tab can be selected. */
	value: Item['id'] | undefined;
	/** The selected item. */
	selectedItem: Item | undefined;
};

/** Passed to `onchange` when the user selects another tab. */
export interface TabsChangeEvent<Item extends TabsItem = TabsItem> {
	/** Id of the newly selected item. */
	readonly value: Item['id'];
	/** Id of the item selected before, if any. */
	readonly previousValue: Item['id'] | undefined;
	/** The newly selected item. */
	readonly item: Item;
	/** The item selected before, if any. */
	readonly previousItem: Item | undefined;
	/** What selected the tab. */
	readonly source: TabsChangeSource;
	/** The selected `role="tab"` button. */
	readonly tab: HTMLButtonElement;
}

/**
 * Attributes of the `role="tablist"` element. It needs exactly one accessible name, `aria-label`
 * or `aria-labelledby`.
 */
export type TabsListProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'aria-orientation' | 'aria-label' | 'aria-labelledby'
> &
	AccessibleName;

/** The data a {@link Tabs} renders. */
type TabsSource<Item extends TabsItem> = {
	/** The tabs, in order. Each id must be non-empty and unique; Tabs throws otherwise. */
	items: readonly Item[];
	/** Attributes of the `role="tablist"` element, with its required accessible name. */
	listProps: TabsListProps;
	/** Renders the content of an item's panel. */
	panel: Snippet<[Item, TabsItemState]>;
};

/** How a {@link Tabs} lets a consumer customize its presentation. */
type TabsTemplates<Item extends TabsItem> = {
	/**
	 * Renders a tab's content in place of `item.label`. It renders inside the tab's button, so it
	 * must not contain interactive content.
	 */
	label?: Snippet<[Item, TabsItemState]>;
	/**
	 * Renders controls beside the tab list, such as an add button. Tabs wraps the list and them in
	 * a bar, so they stay out of the tablist and its arrow keys.
	 */
	actions?: Snippet<[TabsActionsState<Item>]>;
};

/** Props every {@link Tabs} takes, however its selection is held. */
type TabsBaseProps<Item extends TabsItem> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'onchange' | 'onclose'
> &
	DataDrivenAuthoring<TabsSource<Item>, TabsTemplates<Item>> & {
		/** Axis of the tab list, exposed as `aria-orientation` and `data-orientation`. @default 'horizontal' */
		orientation?: TabsOrientation;
		/** Puts the tab list before or after the panels, exposed as `data-placement`. @default 'start' */
		placement?: TabsPlacement;
		/** Whether focus alone selects a tab. @default 'automatic' */
		activation?: TabsActivation;
		/** Which panels are in the DOM. @default 'always' */
		panelMount?: TabsPanelMount;
		/** How the tabs share the list's length, exposed as `data-sizing`. @default 'content' */
		tabSizing?: TabsSizing;
		/** Look hint exposed as `data-variant`. @default 'line' */
		variant?: 'line' | 'pill';
		/** Density hint exposed as `data-size`. @default 'medium' */
		size?: 'small' | 'medium' | 'large';
		/**
		 * Adds an `aria-hidden` indicator inside the list that follows the selected tab. Tabs writes its
		 * offset and size as `--ui-tabs-indicator-x`, `-y`, `-width` and `-height`. @default false
		 */
		indicator?: boolean;
		/** Called when the user selects another tab, not when `value` is changed from outside. */
		onchange?: (event: TabsChangeEvent<NoInfer<Item>>) => void;
	};

/** {@link Tabs} props with a bindable `value`. */
export type TabsControlledProps<Item extends TabsItem = TabsItem> = TabsBaseProps<Item> & {
	/**
	 * Bindable id of the selected item. Tabs replaces an id that names no enabled item: with the
	 * first enabled item at first, and later with the enabled item nearest the last selection.
	 */
	value?: NoInfer<Item['id']>;
	/** Not available when `value` is bound. */
	defaultValue?: never;
};

/** {@link Tabs} props with an initial `defaultValue`. */
export type TabsDefaultProps<Item extends TabsItem = TabsItem> = TabsBaseProps<Item> & {
	/** Not available when `defaultValue` sets the initial selection. */
	value?: never;
	/** Id of the item selected first. @default the first enabled item */
	defaultValue?: NoInfer<Item['id']>;
};

/**
 * Props of {@link Tabs}: `items` is the data, `listProps` names the tab list, `panel` renders
 * each panel, and `value` is bound or `defaultValue` set, not both. `onclose` is required once an
 * item is `closable: true`, and `onreorder` once `reorderable` is set. `class` and every other
 * attribute go to the root element.
 */
export type TabsProps<Item extends TabsItem = TabsItem> = (
	TabsControlledProps<Item> | TabsDefaultProps<Item>
) &
	TabsCloseProps<Item> &
	TabsReorderProps<Item>;
