import { untrack } from 'svelte';
import type { CarouselChangeEvent, CarouselChangeSource, CarouselItem } from './types.js';

/** Throws unless every id is non-empty and unique; returns `items` otherwise. */
export function validateCarouselItems<Item extends CarouselItem>(
	items: readonly Item[]
): readonly Item[] {
	const seen = new Set<string>();

	for (const [index, item] of items.entries()) {
		if (item.id.trim() === '') throw new Error(`Carousel item ${index} needs a non-empty id.`);
		if (seen.has(item.id)) throw new Error(`Carousel item id "${item.id}" is not unique.`);
		seen.add(item.id);
	}

	return items;
}

type CarouselModelOptions<Item extends CarouselItem> = {
	items: () => readonly Item[];
	value: () => string | undefined;
	loop: () => boolean;
	/** Stores the id the selection now holds. */
	setValue: (id: Item['id'] | undefined) => void;
	/** Reports a change the user, or a change of `items`, made. */
	onchange: (event: CarouselChangeEvent<Item>) => void;
};

/**
 * Selection and navigation of a carousel, driven by its items and never by the markup. The
 * selection resolves synchronously, so the server renders the right slide; an id that left `items`
 * gives way to the item now at its index.
 */
export class CarouselModel<Item extends CarouselItem> {
	readonly items: readonly Item[];
	readonly ids: readonly Item['id'][];
	/** Id of the selected item: `value` when it names an item, otherwise the one at the last index. */
	readonly selected: Item['id'] | undefined;
	readonly selectedIndex: number;
	readonly canPrevious: boolean;
	readonly canNext: boolean;

	readonly #options: CarouselModelOptions<Item>;
	/** The items as of the last settle, to tell a removed id from an unknown one. Not reactive. */
	#known: readonly Item[] = [];
	#lastIndex = 0;

	constructor(options: CarouselModelOptions<Item>) {
		this.#options = options;
		this.items = $derived(validateCarouselItems(options.items()));
		this.ids = $derived(this.items.map((item) => item.id));
		this.selected = $derived.by(() => {
			const value = options.value();

			if (value !== undefined && this.ids.includes(value)) return value;

			return this.ids[Math.min(this.#lastIndex, this.ids.length - 1)];
		});
		this.selectedIndex = $derived(
			this.selected === undefined ? -1 : this.ids.indexOf(this.selected)
		);
		this.canPrevious = $derived(this.ids.length > 1 && (options.loop() || this.selectedIndex > 0));
		this.canNext = $derived(
			this.ids.length > 1 && (options.loop() || this.selectedIndex < this.ids.length - 1)
		);
		this.#known = untrack(() => this.items);

		const initial = untrack(options.value);

		if (
			initial !== undefined &&
			this.#known.length > 0 &&
			!untrack(() => this.ids).includes(initial)
		) {
			throw new Error(`Carousel value "${initial}" names no item.`);
		}
	}

	/**
	 * Records the resolved selection and writes it to `value` when it differs. Call it from an
	 * effect that runs before rendering. A selected item that was removed gives way to a change with
	 * source `items`; an id that was never an item throws.
	 */
	settle(): void {
		const { ids, selected, items } = this;
		const value = untrack(this.#options.value);
		const known = this.#known;

		this.#known = items;
		if (selected === undefined) {
			this.#lastIndex = 0;
			if (value !== undefined) this.#options.setValue(undefined);

			return;
		}

		this.#lastIndex = ids.indexOf(selected);
		if (value === selected) return;

		const removed = value === undefined ? undefined : known.find((item) => item.id === value);

		if (value !== undefined && !removed)
			throw new Error(`Carousel value "${value}" names no item.`);
		this.#options.setValue(selected);
		if (removed) this.#emit(selected, removed, 'items');
	}

	/** Selects the item with `id`, unless it is selected already or names no item. */
	select(id: Item['id'], source: CarouselChangeSource, originalEvent?: Event): void {
		if (id === this.selected || !this.ids.includes(id)) return;

		const previous = this.items.find((item) => item.id === this.selected);

		this.#lastIndex = this.ids.indexOf(id);
		this.#options.setValue(id);
		this.#emit(id, previous, source, originalEvent);
	}

	/** Moves one item back (`-1`) or on (`1`), wrapping only when `loop` is set. */
	move(direction: -1 | 1, source: CarouselChangeSource, originalEvent?: Event): void {
		const count = this.ids.length;

		if (count < 2) return;

		const next = Math.max(0, this.selectedIndex) + direction;
		const index = this.#options.loop()
			? (next + count) % count
			: Math.min(count - 1, Math.max(0, next));

		this.select(this.ids[index], source, originalEvent);
	}

	/** Selects the first (`-1`) or last (`1`) item. */
	edge(end: -1 | 1, source: CarouselChangeSource, originalEvent?: Event): void {
		const id = end === -1 ? this.ids[0] : this.ids.at(-1);

		if (id !== undefined) this.select(id, source, originalEvent);
	}

	#emit(
		id: Item['id'],
		previousItem: Item | undefined,
		source: CarouselChangeSource,
		originalEvent?: Event
	): void {
		this.#options.onchange({
			value: id,
			previousValue: previousItem?.id,
			index: this.ids.indexOf(id),
			source,
			originalEvent,
			item: this.items.find((item) => item.id === id)!,
			previousItem
		});
	}
}
