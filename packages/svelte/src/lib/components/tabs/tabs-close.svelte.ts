import { tick } from 'svelte';
import type { TabsCloseEvent, TabsCloseSource } from './edit-types.js';
import type { TabsModel } from './tabs-model.svelte.js';
import type { TabsItem } from './types.js';

type TabsCloseOptions<Item extends TabsItem> = {
	model: TabsModel<Item>;
	onclose: () => ((event: TabsCloseEvent<Item>) => void) | undefined;
	/** Whether a reorder is pending, which holds closing back. */
	blocked: () => boolean;
};

/**
 * Closing of a tab: asks `onclose`, and once the source has removed the item puts focus on the
 * enabled tab now at its index. Selection needs nothing from here: the model already moves it to
 * the nearest enabled item when the selected one is gone.
 */
export class TabsClose<Item extends TabsItem> {
	readonly #options: TabsCloseOptions<Item>;

	constructor(options: TabsCloseOptions<Item>) {
		this.#options = options;
	}

	/** Asks `onclose` to close the item, unless it is not closable, disabled or a reorder is pending. */
	request(item: Item, source: TabsCloseSource, tab: HTMLButtonElement): void {
		const { model, onclose, blocked } = this.#options;
		const handler = onclose();
		const index = model.items.findIndex((candidate) => candidate.id === item.id);

		if (!handler || !item.closable || item.disabled || blocked() || index < 0) return;

		let prevented = false;
		// Read before the source removes the tab: focus leaves with it.
		const focus = source === 'pointer' || tab.contains(document.activeElement);

		handler({
			value: item.id,
			item,
			beforeItem: model.items[index - 1],
			afterItem: model.items[index + 1],
			source,
			tab,
			get defaultPrevented() {
				return prevented;
			},
			preventDefault() {
				prevented = true;
			}
		});

		if (!prevented && focus) void this.#restoreFocus(item.id, index);
	}

	/** After the removal has rendered, focuses the enabled tab at `index`, or the nearest one. */
	async #restoreFocus(id: string, index: number): Promise<void> {
		const { model } = this.#options;

		await tick();

		// The source kept the item, so nothing closed.
		if (model.items.some((item) => item.id === id)) return;

		const target = model.roving.nearestEnabled(index);

		if (target) model.roving.focus(target.id);
	}
}
