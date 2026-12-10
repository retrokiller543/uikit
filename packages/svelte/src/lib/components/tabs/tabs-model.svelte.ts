import { untrack } from 'svelte';
import type {
	TabsActivation,
	TabsChangeSource,
	TabsItem,
	TabsItemState,
	TabsOrientation,
	TabsPanelMount
} from './types.js';

/** Where a key moves focus among the enabled tabs. */
export type TabsDirection = 'previous' | 'next' | 'first' | 'last';

/** Throws unless every id is non-empty and unique; returns `items` otherwise. */
export function validateTabsItems<Item extends TabsItem>(items: readonly Item[]): readonly Item[] {
	const seen = new Set<string>();

	for (const [index, item] of items.entries()) {
		if (item.id.trim() === '') throw new Error(`Tabs item ${index} needs a non-empty id.`);
		if (seen.has(item.id)) throw new Error(`Tabs item id "${item.id}" is not unique.`);
		seen.add(item.id);
	}

	return items;
}

type TabsModelOptions<Item extends TabsItem> = {
	/** Prefix of the tab and panel element ids. */
	id: string;
	items: () => readonly Item[];
	value: () => string | undefined;
	orientation: () => TabsOrientation;
	activation: () => TabsActivation;
	onselect: (item: Item, source: TabsChangeSource, tab: HTMLButtonElement) => void;
};

/**
 * Selection, roving focus and activation of a tab set, driven by the items it is given and the
 * tab elements that register, never by the markup. The selection resolves synchronously, so the
 * server renders the right tab, and falls back to an enabled item when `value` names none.
 *
 * Edits to the collection (closing, reordering) build on `nearestEnabled`, `focus` and
 * `direction`, so they need no second source of order or focus.
 */
export class TabsModel<Item extends TabsItem> {
	readonly items: readonly Item[];
	/** Id of the selected item: `value` when it names an enabled item, otherwise a fallback. */
	readonly selected: Item['id'] | undefined;

	readonly #options: TabsModelOptions<Item>;
	readonly #elements = new Map<string, HTMLButtonElement>();
	#visited = $state.raw<readonly string[]>([]);
	/** Index of the last settled selection: where a fallback is looked for. Not reactive. */
	#lastIndex = 0;
	#focusSource: TabsChangeSource | undefined;
	#quiet = false;

	constructor(options: TabsModelOptions<Item>) {
		this.#options = options;
		this.items = $derived(validateTabsItems(options.items()));
		this.selected = $derived.by(() => {
			const current = this.items.find((item) => item.id === options.value());

			return current && !current.disabled ? current.id : this.nearestEnabled(this.#lastIndex)?.id;
		});
	}

	get selectedItem(): Item | undefined {
		return this.items.find((item) => item.id === this.selected);
	}

	tabId(id: string): string {
		return `${this.#options.id}-tab-${encodeURIComponent(id)}`;
	}

	panelId(id: string): string {
		return `${this.#options.id}-panel-${encodeURIComponent(id)}`;
	}

	itemState(item: Item, index: number): TabsItemState {
		return {
			selected: this.selected === item.id,
			disabled: Boolean(item.disabled),
			index,
			count: this.items.length
		};
	}

	/** Whether the item's panel is in the DOM under `mount`. */
	isMounted(id: string, mount: TabsPanelMount): boolean {
		return (
			this.selected === id || mount === 'always' || (mount === 'lazy' && this.#visited.includes(id))
		);
	}

	/** The enabled item at `index`, or the nearest one after it, or else before it. */
	nearestEnabled(index: number): Item | undefined {
		const start = Math.max(0, Math.min(index, this.items.length - 1));
		const enabled = (item: Item) => !item.disabled;

		return (
			this.items.slice(start).find(enabled) ?? this.items.slice(0, start).reverse().find(enabled)
		);
	}

	/**
	 * Records the resolved selection, so a later fallback starts from its index and a lazy panel
	 * stays mounted once shown. Call it from an effect; it returns the id `value` should hold.
	 */
	settle(): Item['id'] | undefined {
		const selected = this.selected;
		const index = this.items.findIndex((item) => item.id === selected);

		if (selected !== undefined && index >= 0) {
			this.#lastIndex = index;
			untrack(() => {
				if (!this.#visited.includes(selected)) this.#visited = [...this.#visited, selected];
			});
		}

		return selected;
	}

	/** Registers the element of a tab, so focus can move to it. Returns the cleanup. */
	register(id: string, element: HTMLButtonElement): () => void {
		this.#elements.set(id, element);

		return () => {
			if (this.#elements.get(id) === element) this.#elements.delete(id);
		};
	}

	/** The selected tab's element. Reading it tracks the selection and the items, which move it. */
	selectedTab(): HTMLButtonElement | undefined {
		const selected = this.selected;
		void this.items;

		return selected === undefined ? undefined : this.#elements.get(selected);
	}

	/** Selects the item unless it is disabled or already selected. */
	select(item: Item, source: TabsChangeSource, tab: HTMLButtonElement): void {
		this.#focusSource = undefined;
		if (item.disabled || item.id === this.selected) return;

		this.#options.onselect(item, source, tab);
	}

	/** Marks the next focus as a pointer press, so automatic activation reports it as such. */
	pressed(): void {
		this.#focusSource = 'pointer';
	}

	/** A tab got focus: automatic activation selects it, unless the focus is a quiet `refocus`. */
	focused(item: Item, tab: HTMLButtonElement): void {
		if (this.#quiet) return;

		const source = this.#focusSource ?? 'focus';

		this.#focusSource = undefined;
		if (this.#options.activation() === 'automatic') this.select(item, source, tab);
	}

	/** The element of the item's tab, once rendered. */
	tabElement(id: string): HTMLButtonElement | undefined {
		return this.#elements.get(id);
	}

	/**
	 * Gives focus back to the item's tab after an edit, without selecting it, and scrolls it into
	 * view. The scroll waits until the focus is in place, so the browser does not jump first.
	 */
	refocus(id: string): void {
		const element = this.#elements.get(id);

		if (!element) return;
		this.#quiet = true;
		element.focus({ preventScroll: true });
		this.#quiet = false;
		element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	/** Moves focus to the item's tab, as the keyboard does. */
	focus(id: string): void {
		const element = this.#elements.get(id);

		if (!element || element === document.activeElement) return;
		this.#focusSource = 'keyboard';
		element.focus();
	}

	/**
	 * The move a key asks for, following the orientation and, for a horizontal list, the writing
	 * direction. A key with Alt, Ctrl or Meta asks for none, unless `modified` says the caller
	 * handles the modifiers itself, as for Alt+Shift+Arrow.
	 */
	direction(event: KeyboardEvent, tab: HTMLElement, modified = false): TabsDirection | undefined {
		if (!modified && (event.altKey || event.ctrlKey || event.metaKey)) return undefined;
		if (event.key === 'Home') return 'first';
		if (event.key === 'End') return 'last';

		const [back, forward] =
			this.#options.orientation() === 'vertical'
				? ['ArrowUp', 'ArrowDown']
				: getComputedStyle(tab).direction === 'rtl'
					? ['ArrowRight', 'ArrowLeft']
					: ['ArrowLeft', 'ArrowRight'];

		return event.key === back ? 'previous' : event.key === forward ? 'next' : undefined;
	}

	/** Moves focus from the item's tab in `direction` among the enabled tabs, wrapping at the ends. */
	move(id: string, direction: TabsDirection): void {
		const enabled = this.items.filter((item) => !item.disabled);
		const count = enabled.length;
		const index = enabled.findIndex((item) => item.id === id);
		const target =
			direction === 'first'
				? enabled[0]
				: direction === 'last'
					? enabled.at(-1)
					: enabled[(index + (direction === 'next' ? 1 : -1) + count) % count];

		if (target) this.focus(target.id);
	}

	/** Handles a key on the item's tab: the arrow keys, Home and End move focus. */
	keydown(item: Item, event: KeyboardEvent & { currentTarget: HTMLElement }): void {
		const direction = this.direction(event, event.currentTarget);

		if (!direction) return;
		event.preventDefault();
		this.move(item.id, direction);
	}
}
