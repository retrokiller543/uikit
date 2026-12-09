import type { MenuEntry, MenuGroup, MenuItem, MenuModel, MenuSelectSource } from './types.js';

/** Time after the last key press that ends a typeahead search, in milliseconds. */
const SEARCH_WINDOW = 500;

export function isSeparator(entry: MenuEntry): entry is { type: 'separator' } {
	return 'type' in entry && entry.type === 'separator';
}

export function isGroup<Item extends MenuItem>(entry: MenuEntry<Item>): entry is MenuGroup<Item> {
	return 'type' in entry && entry.type === 'group';
}

/** The focusable items of `entries` in document order, groups flattened. */
export function flattenItems<Item extends MenuItem>(entries: readonly MenuEntry<Item>[]): Item[] {
	return entries.flatMap((entry) =>
		isSeparator(entry) ? [] : isGroup(entry) ? [...entry.items] : [entry]
	);
}

type MenuModelOptions<Item extends MenuItem> = {
	entries: () => readonly MenuEntry<Item>[];
	onselect: (item: Item, source: MenuSelectSource, element: HTMLButtonElement) => void;
};

type Boundary = 'first' | 'last';

/**
 * Keyboard and focus behaviour of a menu, driven by the items it is given and the elements they
 * register, not by the `items` prop. Disabled items take part: they can be focused and found by
 * typeahead, but are never selected.
 */
export class MenuController<Item extends MenuItem> implements MenuModel<Item> {
	active = $state<string>();

	readonly #options: MenuModelOptions<Item>;
	readonly #elements = new Map<string, HTMLButtonElement>();
	readonly #items: Item[];
	#search = '';
	#timer: ReturnType<typeof setTimeout> | undefined;

	constructor(options: MenuModelOptions<Item>) {
		this.#options = options;
		this.#items = $derived(flattenItems(options.entries()));
	}

	isActive(value: string): boolean {
		return this.active === value;
	}

	register(value: string, element: HTMLButtonElement): () => void {
		this.#elements.set(value, element);

		return () => {
			if (this.#elements.get(value) === element) this.#elements.delete(value);
		};
	}

	activate(value: string): void {
		this.active = value;
	}

	focus(value: string, scroll = true): void {
		const element = this.#elements.get(value);

		this.active = value;
		element?.focus();
		if (scroll) element?.scrollIntoView({ block: 'nearest' });
	}

	select(item: Item, source: MenuSelectSource, element: HTMLButtonElement): void {
		if (!item.disabled) this.#options.onselect(item, source, element);
	}

	focusBoundary(boundary: Boundary): void {
		const item = boundary === 'first' ? this.#items[0] : this.#items.at(-1);

		if (item) this.focus(item.value);
	}

	/** The focusable items in document order. */
	get items(): readonly Item[] {
		return this.#items;
	}

	/** Moves focus one item on, wrapping at either end. */
	focusRelative(direction: 'next' | 'previous'): void {
		const count = this.#items.length;
		if (count === 0) return;

		const index = this.#items.findIndex((item) => item.value === this.active);
		const next =
			index < 0 ? (direction === 'next' ? 0 : count - 1) : index + (direction === 'next' ? 1 : -1);

		this.focus(this.#items[(next + count) % count].value);
	}

	/**
	 * Moves focus to the first item, from the active one on, whose label or keyword starts with what
	 * was typed. Typing one character repeatedly cycles through the items that start with it.
	 */
	typeahead(character: string): void {
		clearTimeout(this.#timer);
		const typed = character.toLocaleLowerCase();

		this.#search = [...this.#search].every((value) => value === typed)
			? typed
			: this.#search + typed;
		this.#timer = setTimeout(() => (this.#search = ''), SEARCH_WINDOW);

		// One character moves on from the active item; a longer search may stay on it.
		const current = this.#items.findIndex((item) => item.value === this.active);
		const start = Math.max(0, this.#search.length > 1 ? current : current + 1);
		const ordered = [...this.#items.slice(start), ...this.#items.slice(0, start)];
		const match = ordered.find((item) =>
			[item.label, ...(item.keywords ?? [])].some((text) =>
				text.trim().toLocaleLowerCase().startsWith(this.#search)
			)
		);

		if (match) this.focus(match.value);
	}

	destroy(): void {
		clearTimeout(this.#timer);
		this.#search = '';
	}
}
