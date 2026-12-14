import type { PointerType } from '@tosic/uikit-core/attachments';
import { CollectionError, type CollectionKey } from '@tosic/uikit-core/collection';
import { tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import {
	createOrderController,
	createSortable,
	type ReorderIntent,
	type SortableController
} from '../../attachments/sortable/index.js';
import type { Collection } from '../../collection/types.js';
import type { DataViewLayout, DataViewReorderEvent, DataViewReorderOptions } from './types.js';

const touchFreePointers: PointerType[] = ['mouse', 'pen'];

/** What a {@link DataViewReorder} reads from its DataView, each read again on every use. */
type DataViewReorderControllerOptions<Item> = {
	model: () => Collection<Item, any, any>;
	reorderable: () => boolean | DataViewReorderOptions | undefined;
	layout: () => DataViewLayout;
	itemLabel: () => ((item: Item) => string) | undefined;
	handleLabel: () => (name: string) => string;
	onreorder: () => ((event: DataViewReorderEvent<Item>) => void | Promise<unknown>) | undefined;
	onreordererror: () => ((error: unknown, event: DataViewReorderEvent<Item>) => void) | undefined;
};

/**
 * Reordering of a DataView's items: keyboard moves and pointer drags through one sortable and
 * order controller over the collection model. The model owns the order, so a move shows at once
 * and is undone when `onreorder` fails; the sortable sees items by key only.
 */
export class DataViewReorder<Item> {
	readonly #options: DataViewReorderControllerOptions<Item>;
	readonly #sortable: SortableController<CollectionKey>;
	readonly #handles = new Map<CollectionKey, HTMLElement>();
	#handled: { error: unknown } | undefined;

	constructor(options: DataViewReorderControllerOptions<Item>) {
		this.#options = options;

		const order = createOrderController<CollectionKey>({
			items: () => options.model().result.entries.map((entry) => entry.key),
			move: (intent) => this.#commit(intent)
		});

		this.#sortable = createSortable({
			order,
			orientation: () => (options.layout() === 'grid' ? 'horizontal' : 'vertical'),
			layout: () => (options.layout() === 'grid' ? 'wrapped' : 'linear'),
			disabled: () => !options.model().canReorder,
			label: (key) => this.#name(key),
			announcedPosition: (index) => ({
				position: options.model().result.from + index,
				total: options.model().result.total
			}),
			onError: (error) => this.#report(error)
		});
	}

	/** Whether `reorderable` is set. */
	get enabled(): boolean {
		return Boolean(this.#options.reorderable());
	}

	/** Whether moves are off right now: the collection cannot reorder, or a move is being stored. */
	get disabled(): boolean {
		return this.#sortable.disabled;
	}

	/** Where a mouse or pen drag starts, when reordering is on. */
	get pointer(): 'handle' | 'item' | undefined {
		const value = this.#options.reorderable();

		if (!value) return undefined;

		return typeof value === 'object' ? (value.pointer ?? 'handle') : 'handle';
	}

	/** The name of an item, which its handle, its checkbox and the announcements use. */
	nameOf(item: Item, key: CollectionKey): string {
		return this.#options.itemLabel()?.(item) ?? String(key);
	}

	/** The accessible name of an item's handle. */
	handleLabel(item: Item, key: CollectionKey): string {
		return this.#options.handleLabel()(this.nameOf(item, key));
	}

	/** Attach to the list element. */
	readonly zone: Attachment<HTMLElement> = (element) =>
		this.enabled ? this.#sortable.zone(element) : undefined;

	/** Attach to an item: it takes part in the drag, and in `item` mode also starts it. */
	item(key: CollectionKey): Attachment<HTMLElement> {
		return (element) => {
			if (!this.enabled) return;

			const wholeItem = this.pointer === 'item';
			const cleanups = [
				this.#sortable.item(key, { pointer: false, keyboard: false })(element),
				wholeItem ? this.#wholeItem(key)(element) : undefined
			];

			return () => {
				for (const cleanup of cleanups) cleanup?.();
			};
		};
	}

	/** Attach to the handle button of an item: keyboard pickup, and the drag start in `handle` mode. */
	handle(key: CollectionKey): Attachment<HTMLElement> {
		return (element) => {
			if (!this.enabled) return;

			const cleanup = this.#sortable.handle(key, { pointer: true, keyboard: true })(element);

			this.#handles.set(key, element);

			return () => {
				cleanup?.();

				if (this.#handles.get(key) === element) this.#handles.delete(key);
			};
		};
	}

	/** Cancels a drag in progress without moving anything. */
	cancel(): void {
		this.#sortable.cancel();
	}

	/** Cancels a drag and releases the sortable. Call when the DataView is destroyed. */
	destroy(): void {
		this.#sortable.destroy();
	}

	/**
	 * Attach to an item that starts its own drag. A press in its checkbox part belongs to the
	 * checkbox, so no pointer type may start a drag from there; the press still bubbles. The capture
	 * listener runs before the sortable's own, which then reads the pointer types.
	 */
	#wholeItem(key: CollectionKey): Attachment<HTMLElement> {
		return (element) => {
			let pointerTypes = touchFreePointers;
			const press = (event: PointerEvent) => {
				const onCheckbox = (event.target as Element).closest('[data-ui-data-view-select]') !== null;

				pointerTypes = onCheckbox ? [] : touchFreePointers;
			};
			const cleanup = this.#sortable.handle(key, {
				pointer: true,
				keyboard: false,
				pointerTypes: () => pointerTypes
			})(element);

			element.addEventListener('pointerdown', press, true);

			return () => {
				element.removeEventListener('pointerdown', press, true);
				cleanup?.();
			};
		};
	}

	#name(key: CollectionKey): string {
		const entry = this.#options.model().result.entries.find((candidate) => candidate.key === key);

		return entry ? this.nameOf(entry.item, key) : String(key);
	}

	async #commit(intent: ReorderIntent<CollectionKey>): Promise<void> {
		const model = this.#options.model();
		const entry = model.result.entries.find((candidate) => candidate.key === intent.activeId);

		if (!entry) {
			throw new CollectionError(
				'invalid-key',
				`Cannot reorder missing item "${String(intent.activeId)}".`
			);
		}

		const event: DataViewReorderEvent<Item> = { item: entry.item, intent };
		const handle = this.#handles.get(intent.activeId);
		const held = handle !== undefined && handle === document.activeElement;
		let failure: { error: unknown } | undefined;

		const outcome = model
			.reorder(intent, async () => {
				try {
					await this.#options.onreorder()?.(event);
				} catch (error) {
					failure = { error };

					throw error;
				}
			})
			.then(
				() => undefined,
				(error: unknown) => ({ error })
			);

		await this.#refocus(handle, held);

		const rejected = await outcome;

		await this.#refocus(handle, held);

		if (!rejected) return;

		const handler = failure ? this.#options.onreordererror() : undefined;

		if (handler) {
			this.#handled = { error: rejected.error };

			try {
				handler(rejected.error, event);
			} catch (error) {
				reportError(error);
			}
		}

		throw rejected.error;
	}

	#report(error: unknown): void {
		const handled = this.#handled;

		this.#handled = undefined;

		if (handled && Object.is(handled.error, error)) return;

		reportError(error);
	}

	async #refocus(handle: HTMLElement | undefined, held: boolean): Promise<void> {
		await tick();

		if (held && handle?.isConnected && document.activeElement === document.body) {
			handle.focus({ preventScroll: true });
		}
	}
}
