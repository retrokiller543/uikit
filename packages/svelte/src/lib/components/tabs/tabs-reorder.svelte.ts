import { tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import {
	createOrderController,
	createSortable,
	type ReorderIntent,
	type SortableController,
	type SortableVisualChange
} from '../../attachments/sortable/index.js';
import type {
	TabsReorderDirection,
	TabsReorderEvent,
	TabsReorderOptions,
	TabsReorderSource
} from './edit-types.js';
import type { TabsModel } from './tabs-model.svelte.js';
import type { TabsItem, TabsOrientation } from './types.js';

type TabsReorderControllerOptions<Item extends TabsItem> = {
	model: TabsModel<Item>;
	reorderable: () => boolean | TabsReorderOptions<Item['id']> | undefined;
	orientation: () => TabsOrientation;
	onreorder: () => ((event: TabsReorderEvent<Item>) => void | Promise<unknown>) | undefined;
	onreordererror: () => ((error: unknown, event: TabsReorderEvent<Item>) => void) | undefined;
	/** Remeasures the indicator at once, after a committed move. */
	snap: () => void;
	/** Remeasures the indicator at once, when a drag ends and the tabs leave their transforms. */
	refresh: () => void;
};

/**
 * Reordering of the tabs: moves by keyboard and menu, and drags by pointer, all through one
 * sortable and order controller over the model's items. The sortable sees tabs by id only, so the
 * order stays the consumer's: `onreorder` applies each move to `items`, and Tabs checks that it did.
 */
export class TabsReorder<Item extends TabsItem> {
	/** Id of the tab whose reorder menu is open. */
	menuFor = $state<string>();

	readonly #options: TabsReorderControllerOptions<Item>;
	readonly #sortable: SortableController<string>;
	#source: TabsReorderSource = 'pointer';

	constructor(options: TabsReorderControllerOptions<Item>) {
		this.#options = options;

		const order = createOrderController<string>({
			items: () => options.model.items.map((item) => item.id),
			move: (intent) => this.#commit(intent)
		});

		this.#sortable = createSortable({
			order,
			orientation: options.orientation,
			activationDistance: () => this.#config?.activationDistance ?? 5,
			visual: () => this.#config?.visual ?? 'default',
			autoScroll: () => (this.#config?.autoScroll === false ? false : { edge: 40, maxSpeed: 6 }),
			preventFocusOnPointerDown: () => this.pointer === 'tab',
			pointerTypes: () => (this.pointer === 'tab' ? ['mouse', 'pen'] : undefined),
			canDrag: (id) => !this.#item(id)?.disabled,
			label: (id) => this.#item(id)?.label ?? id,
			onVisualChange: (change) => this.#visualChange(change)
		});
	}

	get enabled(): boolean {
		return Boolean(this.#options.reorderable());
	}

	/** How the pointer drags tabs, if it does. */
	get pointer(): 'handle' | 'tab' | undefined {
		return this.#config?.pointer;
	}

	/** Whether a move is in flight: dragging and closing wait for it. */
	get pending(): boolean {
		return this.#sortable.disabled;
	}

	/** Values of `aria-keyshortcuts` for a tab: the keys that reorder it. */
	get shortcuts(): string[] {
		if (!this.enabled) return [];

		const arrows =
			this.#options.orientation() === 'horizontal'
				? ['ArrowLeft', 'ArrowRight']
				: ['ArrowUp', 'ArrowDown'];

		return [
			...arrows.map((arrow) => `Alt+Shift+${arrow}`),
			...(this.pointer === 'handle' ? ['Shift+F10'] : [])
		];
	}

	/** Attach to the tab list. Dragging starts only when `pointer` is set. */
	readonly zone: Attachment<HTMLElement> = (element) =>
		this.pointer ? this.#sortable.zone(element) : undefined;

	/** Attach to a tab: it takes part in the drag, and in `tab` mode also starts it. */
	tab(id: string): Attachment<HTMLElement> {
		return (element) => {
			const pointer = this.pointer;

			if (!pointer) return;

			const cleanups = [
				this.#sortable.item(id, { pointer: false, keyboard: false })(element),
				pointer === 'tab'
					? this.#sortable.handle(id, { pointer: true, keyboard: false })(element)
					: undefined
			];

			return () => {
				for (const cleanup of cleanups) cleanup?.();
			};
		};
	}

	/** Attach to the grip inside a tab, which starts the drag in `handle` mode. */
	grip(id: string): Attachment<HTMLElement> {
		return (element) =>
			this.pointer === 'handle'
				? this.#sortable.handle(id, { pointer: true, keyboard: false })(element)
				: undefined;
	}

	/** Whether the tab can move one place the way `direction` says. */
	canReorder(id: string, direction: TabsReorderDirection): boolean {
		if (!this.enabled || this.pending) return false;

		const { items } = this.#options.model;
		const index = items.findIndex((item) => item.id === id);
		const target = index + (direction === 'next' ? 1 : -1);

		return index >= 0 && !items[index].disabled && target >= 0 && target < items.length;
	}

	/** Moves the tab one place, for the keyboard or the menu. Does nothing when it cannot move. */
	request(id: string, direction: TabsReorderDirection, source: 'keyboard' | 'menu'): void {
		// The sortable's own `move` skips these checks.
		if (!this.canReorder(id, direction)) return;

		this.#source = source;
		void this.#sortable
			.move(id, direction === 'next' ? 1 : -1)
			.catch(() => {})
			.finally(() => (this.#source = 'pointer'));
	}

	/** Opens the reorder menu of a tab, when it has one and can move. */
	openMenu(id: string): void {
		if (
			this.pointer === 'handle' &&
			(this.canReorder(id, 'previous') || this.canReorder(id, 'next'))
		) {
			this.menuFor = id;
		}
	}

	toggleMenu(id: string): void {
		if (this.menuFor === id) this.closeMenu();
		else this.openMenu(id);
	}

	closeMenu(): void {
		this.menuFor = undefined;
	}

	/** Cancels a drag and releases the sortable. Call when Tabs is destroyed. */
	destroy(): void {
		this.#sortable.destroy();
	}

	get #config(): TabsReorderOptions<Item['id']> | undefined {
		const value = this.#options.reorderable();

		return typeof value === 'object' ? value : undefined;
	}

	#item(id: string): Item | undefined {
		return this.#options.model.items.find((item) => item.id === id);
	}

	async #commit(intent: ReorderIntent<string>): Promise<void> {
		const { model, onreorder, onreordererror, snap } = this.#options;
		const { items } = model;
		const item = this.#item(intent.activeId);
		const tab = model.tabElement(intent.activeId);

		if (!item || !tab) throw new Error(`Cannot reorder missing tab "${intent.activeId}".`);

		const event: TabsReorderEvent<Item> = {
			value: item.id,
			item,
			fromIndex: intent.fromIndex,
			toIndex: intent.toIndex,
			direction: intent.toIndex > intent.fromIndex ? 'next' : 'previous',
			source: this.#source,
			beforeItem: items.find((candidate) => candidate.id === intent.afterId),
			afterItem: items.find((candidate) => candidate.id === intent.beforeId),
			tab
		};

		try {
			await onreorder()?.(event);
			await tick();

			if (model.items.findIndex((candidate) => candidate.id === item.id) !== intent.toIndex) {
				throw new Error(`Tabs onreorder did not move "${item.id}" to index ${intent.toIndex}.`);
			}

			// A pointer drag leaves focus where the press put it.
			if (event.source !== 'pointer') model.refocus(item.id);
			snap();
		} catch (error) {
			onreordererror()?.(error, event);
			throw error;
		}
	}

	#visualChange(change: SortableVisualChange<string>): void {
		const callback = this.#config?.onvisualchange;

		// Measured mid-drag, a tab's box includes its transform, so measure again once they reset.
		if (change.phase === 'idle') this.#options.refresh();

		if (!callback) return;

		if (change.phase === 'active') {
			callback({
				phase: 'active',
				reason: change.reason,
				value: change.state.activeId,
				fromIndex: change.state.intent.fromIndex,
				toIndex: change.state.intent.toIndex,
				movement: change.state.movement
			});
		} else {
			callback({
				phase: 'idle',
				reason: change.reason,
				value: change.previous.activeId,
				fromIndex: change.previous.intent.fromIndex,
				toIndex: change.previous.intent.toIndex
			});
		}
	}
}
