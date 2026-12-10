import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';

/**
 * One destination or action of a {@link Nav}. A link when it has an `href`; a button when it has
 * an `onclick`, is `disabled` or has no `href`. Extend it with your own fields (a count, an icon
 * name): the snippets receive the whole item.
 */
export type NavItem = {
	/** Stable, unique identity within its group, used for keyed rendering. */
	id: string;
	/** Visible text, used when no `item` snippet is given. */
	label: string;
	/** Destination. Nav does not resolve routes: pass the final URL. */
	href?: string;
	/** Makes the item an action `<button>`, even when it also has an `href`. */
	onclick?: (event: MouseEvent) => void;
	/**
	 * Marks the item as the current destination (`aria-current="page"`). Nav never infers it.
	 * @default false
	 */
	current?: boolean;
	/**
	 * Prevents activation. A disabled item is a disabled `<button>`, whatever its `href`.
	 * @default false
	 */
	disabled?: boolean;
	/** Why a disabled item is unavailable. It is visually hidden and linked through `aria-describedby`. */
	reason?: string;
	/** Supplementary text shown below the label. */
	description?: string;
};

/** A labelled group of items in a {@link Nav}. */
export type NavGroup = {
	/** Stable, unique identity, used for keyed rendering. */
	id: string;
	/** Visible heading, which also names the group's list. */
	label: string;
	/** The group's items, in order. */
	items: readonly NavItem[];
	/**
	 * Lets the heading collapse the list, through the same open-state model as Disclosure.
	 * @default false
	 */
	collapsible?: boolean;
	/**
	 * Whether a collapsible group starts open. Only a collapsible group has an open state.
	 * @default true
	 */
	defaultOpen?: boolean;
};

/** What a {@link Nav}'s snippets receive about the item they render. */
export type NavItemState = {
	/** Whether the item is the current destination. */
	current: boolean;
	/** Whether the item is disabled. */
	disabled: boolean;
};

/** A {@link Nav} snippet that renders something about one item. */
export type NavItemSnippet<Item extends NavItem = NavItem> = Snippet<[Item, NavItemState]>;

/** The data a {@link Nav} renders. */
type NavSource<Groups extends readonly NavGroup[]> = {
	/** The groups, in order. */
	groups: Groups;
};

/** How a {@link Nav} lets a consumer customize its items. */
type NavTemplates<Item extends NavItem> = {
	/** Renders one item's label in place of `item.label`, inside the link or button. */
	item?: NavItemSnippet<Item>;
	/** Renders an item's leading icon. It sits in an `aria-hidden` wrapper, so it must be decorative. */
	icon?: NavItemSnippet<Item>;
	/** Renders an item's trailing count or status, such as an unread number. */
	badge?: NavItemSnippet<Item>;
};

/** Props of {@link Nav}. Other attributes, `class` included, go to the `<nav>`. */
export type NavProps<Groups extends readonly NavGroup[] = readonly NavGroup[]> = Omit<
	HTMLAttributes<HTMLElement>,
	'children' | 'role' | 'aria-label' | 'aria-labelledby'
> &
	AccessibleName &
	DataDrivenAuthoring<NavSource<Groups>, NavTemplates<Groups[number]['items'][number]>> & {
		/**
		 * Which way the groups, and the items in each list, line up: a column when `'vertical'`, a row when
		 * `'horizontal'`. Exposed as `data-orientation`. Nav does not
		 * change its keyboard behaviour: every link and button is a tab stop.
		 * @default 'vertical'
		 */
		orientation?: 'vertical' | 'horizontal';
	};
