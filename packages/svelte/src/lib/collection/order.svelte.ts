import type { CollectionEntry, CollectionKey } from '@tosic/uikit-core/collection';
import type { ReorderIntent } from '../attachments/sortable/types.js';

/**
 * A manual order of keys laid over the current page. It never changes the source: `apply` returns
 * the entries in the overlay's order, and `clear` drops the overlay so the source order shows again.
 */
export class OrderOverlay {
	#keys = $state.raw<readonly CollectionKey[] | undefined>(undefined);
	#shown: readonly CollectionKey[] = [];
	#generation = 0;

	/** Counts overlay changes. A query change, a page or a reconcile clears the overlay and raises it. */
	get generation(): number {
		return this.#generation;
	}

	/**
	 * Returns the entries in the overlay's order. Keys the overlay does not list keep their source
	 * order after the listed ones. Without an overlay the entries come back unchanged.
	 */
	apply<Item>(entries: CollectionEntry<Item>[]): CollectionEntry<Item>[] {
		const keys = this.#keys;
		let result = entries;

		if (keys) {
			const rank = new Map(keys.map((key, position) => [key, position]));
			const listed = entries.filter((entry) => rank.has(entry.key));
			const unlisted = entries.filter((entry) => !rank.has(entry.key));

			listed.sort((a, b) => rank.get(a.key)! - rank.get(b.key)!);
			result = [...listed, ...unlisted];
		}

		this.#shown = result.map((entry) => entry.key);

		return result;
	}

	/** Drops the overlay so the source order shows again. */
	clear(): void {
		this.#keys = undefined;
		this.#generation += 1;
	}

	/**
	 * Moves the active key at once, awaits `commit`, and puts the previous overlay back when
	 * `commit` throws or rejects, then rethrows. The rollback is skipped when the overlay changed
	 * in the meantime, so it never restores an overlay that a query change already cleared.
	 */
	async reorder(
		intent: ReorderIntent<CollectionKey>,
		commit: (intent: ReorderIntent<CollectionKey>) => void | Promise<void>
	): Promise<void> {
		const previous = this.#keys;
		const next = this.#shown.filter((key) => key !== intent.activeId);
		const index = Math.min(Math.max(0, intent.toIndex), next.length);
		const generation = this.#generation + 1;

		next.splice(index, 0, intent.activeId);
		this.#keys = next;
		this.#generation = generation;

		try {
			await commit(intent);
		} catch (error) {
			if (this.#generation === generation) {
				this.#keys = previous;
				this.#generation += 1;
			}

			throw error;
		}
	}
}
