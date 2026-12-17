import { untrack } from 'svelte';
import { validateIds } from '../../utils/ids.js';
import { RovingModel } from '../../utils/roving.svelte.js';
import type {
	TabsActivation,
	TabsChangeSource,
	TabsItem,
	TabsItemState,
	TabsOrientation,
	TabsPanelMount
} from './types.js';

/** Throws unless every id is non-empty and unique; returns `items` otherwise. */
export function validateTabsItems<Item extends TabsItem>(items: readonly Item[]): readonly Item[] {
	return validateIds(items, 'Tabs item');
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
 * Edits to the collection (closing, reordering) build on `roving`, so they need no second
 * source of order or focus.
 */
export class TabsModel<Item extends TabsItem> {
	readonly items: readonly Item[];
	/** The roving focus over the tabs: their elements, the keys and the moves. */
	readonly roving: RovingModel<Item, HTMLButtonElement>;
	/** Id of the selected item: `value` when it names an enabled item, otherwise a fallback. */
	readonly selected: Item['id'] | undefined;

	readonly #options: TabsModelOptions<Item>;
	#visited = $state.raw<readonly string[]>([]);
	/** Index of the last settled selection: where a fallback is looked for. Not reactive. */
	#lastIndex = 0;
	#focusSource: TabsChangeSource | undefined;

	constructor(options: TabsModelOptions<Item>) {
		this.#options = options;
		this.items = $derived(validateTabsItems(options.items()));
		this.roving = new RovingModel<Item, HTMLButtonElement>({
			items: () => this.items,
			isEnabled: (item) => !item.disabled,
			orientation: options.orientation,
			beforeFocus: () => (this.#focusSource = 'keyboard')
		});
		this.selected = $derived.by(() => {
			const current = this.items.find((item) => item.id === options.value());

			return current && !current.disabled
				? current.id
				: this.roving.nearestEnabled(this.#lastIndex)?.id;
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

	/** The selected tab's element. Reading it tracks the selection and the items, which move it. */
	selectedTab(): HTMLButtonElement | undefined {
		const selected = this.selected;
		void this.items;

		return selected === undefined ? undefined : this.roving.element(selected);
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
		if (this.roving.quiet) return;

		const source = this.#focusSource ?? 'focus';

		this.#focusSource = undefined;
		if (this.#options.activation() === 'automatic') this.select(item, source, tab);
	}
}
