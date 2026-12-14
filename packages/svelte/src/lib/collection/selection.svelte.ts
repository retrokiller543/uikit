import type { CollectionEntry, CollectionKey, SelectionState } from '@tosic/uikit-core/collection';
import { rangeKeys, selectionState, setKeys } from '@tosic/uikit-core/collection';
import { untrack } from 'svelte';
import type { CollectionSelection, SelectionChange, SelectionOptions } from './types.js';

/** The selection model behind `createCollection({ selection })`. */
export class SelectionModel<Item> implements CollectionSelection<Item> {
	readonly #entries: () => readonly CollectionEntry<Item>[];
	readonly #options: SelectionOptions<Item>;
	#local = $state.raw<ReadonlySet<CollectionKey>>(new Set());
	#anchor = $state.raw<CollectionKey | undefined>();

	readonly #page = $derived.by(() => this.#entries().map((entry) => entry.key));
	readonly #eligible = $derived.by(
		() =>
			new Set(
				this.#entries()
					.filter((entry) => this.eligibility(entry.item) === true)
					.map((entry) => entry.key)
			)
	);

	/**
	 * @param entries - Reads the entries of the shown page.
	 * @param options - The collection's `selection` option.
	 */
	constructor(entries: () => readonly CollectionEntry<Item>[], options: SelectionOptions<Item>) {
		this.#entries = entries;
		this.#options = options;
	}

	/** The selected keys: the app's when it supplies `value`, otherwise the model's own. */
	get keys(): ReadonlySet<CollectionKey> {
		return this.#options.value ? this.#options.value() : this.#local;
	}

	/** The row of the shown page toggled last, until `clear`. */
	get anchor(): CollectionKey | undefined {
		return this.#anchor;
	}

	/** Whether the shown page's selectable items are none, some or all selected. */
	get pageState(): SelectionState {
		return selectionState(this.keys, [...this.#eligible]);
	}

	/** Whether the key is selected. */
	has(key: CollectionKey): boolean {
		return this.keys.has(key);
	}

	/** `true` when the item can be selected, otherwise `false` or the reason it cannot. */
	eligibility(item: Item): boolean | string {
		const { selectable } = this.#options;

		return selectable ? selectable(item) || false : true;
	}

	/**
	 * Selects or deselects one key, or with `range` the keys from the anchor to it. Reads nothing
	 * tracked, so an effect that calls it depends only on what it passes in.
	 */
	toggle(key: CollectionKey, on: boolean, { range = false }: { range?: boolean } = {}): void {
		untrack(() => {
			let keys = [key];

			if (on && !this.#eligible.has(key)) {
				return;
			}

			if (this.#page.includes(key)) {
				const anchor = this.#anchor;

				if (range && anchor !== undefined) {
					keys = rangeKeys(this.#page, anchor, key);
				}

				this.#anchor = key;
			}

			this.#apply(keys.length > 1 ? keys.filter((each) => this.#eligible.has(each)) : keys, on, {
				reason: keys.length > 1 ? 'range' : 'row',
				key
			});
		});
	}

	/** Selects or deselects the shown page's selectable items. Reads nothing tracked. */
	togglePage(on: boolean): void {
		untrack(() => this.#apply([...this.#eligible], on, { reason: 'page' }));
	}

	/** Deselects every key and forgets the anchor. Reads nothing tracked. */
	clear(): void {
		untrack(() => {
			this.#anchor = undefined;
			this.#apply([...this.keys], false, { reason: 'clear' });
		});
	}

	/** Proposes the change of the keys that would differ, and does nothing when none would. */
	#apply(keys: readonly CollectionKey[], on: boolean, change: SelectionChange): void {
		const current = this.keys;
		const differing = keys.filter((key) => current.has(key) !== on);

		if (differing.length === 0) {
			return;
		}

		const next = setKeys(current, differing, on);

		if (!this.#options.value) {
			this.#local = next;
		}

		this.#options.onchange?.(next, change);
	}
}
