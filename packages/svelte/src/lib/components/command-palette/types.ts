import type { Snippet } from 'svelte';
import type { CollectionItemState, DataDrivenAuthoring } from '../../authoring.js';
import type { DialogBehaviorProps, DialogNativeProps } from '../dialog/types.js';

/** What ran a command: the Enter key or a click or tap. */
export type CommandPaletteSelectSource = 'keyboard' | 'pointer';

/** One command of a {@link CommandPalette}. Extra members are kept and reach the snippets, `filter` and `onselect`. */
export type CommandPaletteItem = {
	/** Identity of the command. Non-empty and unique; CommandPalette throws otherwise. Option ids never derive from it. */
	id: string;
	/** Visible text and accessible name of the command. */
	label: string;
	/** Extra words the default filter matches besides the label. */
	keywords?: readonly string[];
	/** Heading to list the command under. Commands without one come first, with no heading. */
	group?: string;
	/** Keyboard hint shown beside the label. Decoration only: it is hidden from assistive technology. */
	shortcut?: string;
	/** Keeps the command listed and announced, but never active and never run. @default false */
	disabled?: boolean;
};

/** What the `item` snippet receives about the command it renders. */
export type CommandPaletteItemState = CollectionItemState;

/** Passed to `onselect` when a command is chosen. */
export interface CommandPaletteSelectEvent<Item extends CommandPaletteItem = CommandPaletteItem> {
	/** The chosen command. */
	readonly item: Item;
	/** Whether Enter or a click chose it. */
	readonly source: CommandPaletteSelectSource;
	/** Keeps the palette open. Without a call, it closes after `onselect` returns. */
	preventDefault(): void;
}

/** Every text a {@link CommandPalette} shows or announces. */
export interface CommandPaletteLabels {
	/** Name of the dialog; visually hidden. @default 'Command palette' */
	title: string;
	/** Accessible name of the search field. @default 'Search commands' */
	search: string;
	/** Placeholder of the search field. @default 'Type a command or search' */
	placeholder: string;
	/** Accessible name of the list of commands. @default 'Commands' */
	list: string;
	/** Announced and shown when no command matches, unless an `empty` snippet replaces it. @default 'No commands found.' */
	empty: string;
	/** Announced and shown while `loading` is true. @default 'Loading commands' */
	loading: string;
}

/** The data a {@link CommandPalette} renders. */
type CommandPaletteSource<Item extends CommandPaletteItem> = {
	/** The commands. Each id must be non-empty and unique. */
	items: readonly Item[];
};

/** How a {@link CommandPalette} lets a consumer customize its presentation. */
type CommandPaletteTemplates<Item extends CommandPaletteItem> = {
	/** Renders a command's content inside its option in place of the label and shortcut. */
	item?: Snippet<[Item, CommandPaletteItemState]>;
	/** Renders in place of the `labels.empty` text when no command matches. */
	empty?: Snippet;
};

/**
 * Props of {@link CommandPalette}: `items` is the data. `class` and every other native dialog
 * attribute go to the `<dialog>` element.
 */
export type CommandPaletteProps<Item extends CommandPaletteItem = CommandPaletteItem> = Omit<
	DialogNativeProps,
	'onselect'
> &
	Pick<
		DialogBehaviorProps,
		| 'id'
		| 'open'
		| 'closeOnEscape'
		| 'restoreFocus'
		| 'preventScroll'
		| 'onopenchange'
		| 'onrequestclose'
		| 'onclose'
	> &
	DataDrivenAuthoring<CommandPaletteSource<Item>, CommandPaletteTemplates<Item>> & {
		/** Bindable search text; kept when the palette closes. Set it from outside to change the field. @default '' */
		query?: string;
		/**
		 * Replaces the default match, a case-insensitive substring of the label or a keyword. Returns
		 * the commands to show; they stay in the order of `items`.
		 */
		filter?: (items: readonly Item[], query: string) => readonly Item[];
		/** Shows the loading text instead of the commands and announces it. @default false */
		loading?: boolean;
		/** Closes on a click on the backdrop. @default true */
		closeOnOutside?: boolean;
		/** Texts to use in place of the English defaults; leave out the ones to keep. */
		labels?: Partial<CommandPaletteLabels>;
		/** Runs when a command is chosen. The palette then closes unless `preventDefault()` was called. */
		onselect?: (event: CommandPaletteSelectEvent<NoInfer<Item>>) => void;
	};
