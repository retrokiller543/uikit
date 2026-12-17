/** Where a key moves focus among the enabled items. */
export type RovingDirection = 'previous' | 'next' | 'first' | 'last';

/** What a {@link RovingModel} reads from its owner: the items, which can take focus, and the layout. */
type RovingOptions<Item extends { id: string | number }> = {
	/** The items in order, already validated. */
	items: () => readonly Item[];
	/** Whether an item can take focus. */
	isEnabled: (item: Item) => boolean;
	orientation: () => 'horizontal' | 'vertical';
	/** Called right before a keyboard move focuses an element, so the caller can tell its source. */
	beforeFocus?: () => void;
};

/**
 * Roving focus over a list of items: the items and their elements are registered, never read from
 * the markup. It resolves a key to a move, wraps over enabled items, finds the nearest enabled item
 * and moves focus, and leaves what the focus means (selecting, running) to its owner.
 */
export class RovingModel<
	Item extends { id: string | number },
	Element extends HTMLElement = HTMLElement
> {
	readonly #options: RovingOptions<Item>;
	readonly #elements = new Map<Item['id'], Element>();
	#quiet = false;
	/** Index of the last settled tab stop: where a fallback is looked for. Not reactive. */
	#lastIndex = 0;

	constructor(options: RovingOptions<Item>) {
		this.#options = options;
	}

	/** True while `refocus` moves focus, so a focus handler can ignore it. */
	get quiet(): boolean {
		return this.#quiet;
	}

	/** Registers the element of an item, so focus can move to it. Returns the cleanup. */
	register(id: Item['id'], element: Element): () => void {
		this.#elements.set(id, element);

		return () => {
			if (this.#elements.get(id) === element) this.#elements.delete(id);
		};
	}

	/** The element of the item, once rendered. */
	element(id: Item['id']): Element | undefined {
		return this.#elements.get(id);
	}

	/** The enabled item at `index`, or the nearest one after it, or else before it. */
	nearestEnabled(index: number): Item | undefined {
		const items = this.#options.items();
		const start = Math.max(0, Math.min(index, items.length - 1));

		return (
			items.slice(start).find(this.#options.isEnabled) ??
			items.slice(0, start).reverse().find(this.#options.isEnabled)
		);
	}

	/**
	 * The tab stop: `current` when it names an enabled item, otherwise the nearest enabled item to
	 * where the last one settled.
	 */
	tabStop(current: Item['id'] | undefined): Item['id'] | undefined {
		const item = this.#options.items().find((candidate) => candidate.id === current);

		return item && this.#options.isEnabled(item)
			? item.id
			: this.nearestEnabled(this.#lastIndex)?.id;
	}

	/** Records where the tab stop settled, so a later fallback starts from its index. True if `id` is an item. */
	settle(id: Item['id'] | undefined): boolean {
		const index = this.#options.items().findIndex((item) => item.id === id);

		if (index >= 0) this.#lastIndex = index;

		return index >= 0;
	}

	/** Moves focus to the item's element, as the keyboard does, unless it already has it. */
	focus(id: Item['id']): void {
		const element = this.#elements.get(id);

		if (!element || element === document.activeElement) return;

		this.#options.beforeFocus?.();
		element.focus();
	}

	/**
	 * Gives focus back to the item's element after an edit, quietly, and scrolls it into view. The
	 * scroll waits until the focus is in place, so the browser does not jump first.
	 */
	refocus(id: Item['id']): void {
		const element = this.#elements.get(id);

		if (!element) return;

		this.#quiet = true;
		element.focus({ preventScroll: true });
		this.#quiet = false;
		element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	/**
	 * The move a key asks for, following the orientation and, for a horizontal list, the writing
	 * direction. A key with Alt, Ctrl or Meta asks for none, unless `modified` says the caller
	 * handles the modifiers itself, as for Alt+Shift+Arrow.
	 */
	direction(
		event: KeyboardEvent,
		element: HTMLElement,
		modified = false
	): RovingDirection | undefined {
		if (!modified && (event.altKey || event.ctrlKey || event.metaKey)) return undefined;
		if (event.key === 'Home') return 'first';
		if (event.key === 'End') return 'last';

		const [back, forward] =
			this.#options.orientation() === 'vertical'
				? ['ArrowUp', 'ArrowDown']
				: getComputedStyle(element).direction === 'rtl'
					? ['ArrowRight', 'ArrowLeft']
					: ['ArrowLeft', 'ArrowRight'];

		return event.key === back ? 'previous' : event.key === forward ? 'next' : undefined;
	}

	/**
	 * Moves focus from the item in `direction` among the enabled items, wrapping at the ends. An id
	 * that is not an item starts at the end the move faces; a focused item that is not enabled, such
	 * as a loading one, moves to its enabled neighbour.
	 */
	move(id: Item['id'], direction: RovingDirection): void {
		const items = this.#options.items();
		const enabled = items.filter(this.#options.isEnabled);
		const target = this.#target(items, enabled, id, direction);

		if (target) this.focus(target.id);
	}

	#target(
		items: readonly Item[],
		enabled: Item[],
		id: Item['id'],
		direction: RovingDirection
	): Item | undefined {
		const index = enabled.findIndex((item) => item.id === id);
		const position = items.findIndex((item) => item.id === id);

		if (direction === 'first') return enabled[0];
		if (direction === 'last') return enabled.at(-1);

		if (index >= 0) {
			return enabled[(index + (direction === 'next' ? 1 : -1) + enabled.length) % enabled.length];
		}

		if (position < 0) return enabled[direction === 'next' ? 0 : enabled.length - 1];

		const after = items.slice(position + 1).filter(this.#options.isEnabled);
		const before = items.slice(0, position).filter(this.#options.isEnabled);

		return direction === 'next' ? (after[0] ?? before[0]) : (before.at(-1) ?? after.at(-1));
	}

	/** Handles a key on the item's element: the arrow keys, Home and End move focus. */
	keydown(item: Item, event: KeyboardEvent & { currentTarget: HTMLElement }): void {
		const direction = this.direction(event, event.currentTarget);

		if (!direction) return;

		event.preventDefault();
		this.move(item.id, direction);
	}
}
