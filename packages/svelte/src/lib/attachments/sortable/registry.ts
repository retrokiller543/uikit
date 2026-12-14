import type { DraggableController, PointerType } from '@tosic/uikit-core/attachments';
import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { applyActivationStyle, type ActivationStyle } from './dom.js';
import { read } from './read.js';
import type { SortableHandleOptions, SortableId, SortableItemOptions } from './types.js';

const noop = () => {};

/**
 * Tracks item and handle elements by id and wires pointer, keyboard and cursor activation to the
 * drag source: an item's handles when it has any, otherwise the item itself. `detached` runs when
 * an item's element goes away, while it is still registered, so a drag of it can end; its sources
 * then come off in the reverse of the order they went on, as each puts back the styles it found.
 * `defaultPointerTypes` applies to every source whose handle sets none of its own. The owner passes
 * plain callbacks rather than an object: their names minify away.
 */
export function createSortableRegistry<Id extends SortableId>(
	draggable: (id: Id) => DraggableController,
	keyboard: (id: Id, element: HTMLElement, handle: boolean) => () => void,
	detached: (id: Id) => void,
	defaultPointerTypes: () => readonly PointerType[] | undefined
) {
	const nodes = new SvelteMap<Id, HTMLElement>();
	const handleNodes = new SvelteMap<Id, SvelteSet<HTMLElement>>();
	const handleOptionsByElement = new SvelteMap<HTMLElement, SortableHandleOptions>();
	const itemOptionsById = new SvelteMap<Id, SortableItemOptions>();
	const handleCleanups = new SvelteMap<HTMLElement, () => void>();
	const itemKeyboardCleanups = new SvelteMap<Id, () => void>();
	const itemActivationStyleCleanups = new SvelteMap<Id, () => void>();

	const hasHandles = (id: Id) => (handleNodes.get(id)?.size ?? 0) > 0;

	/** Pointer types that may start a drag from `source`; undefined allows all. */
	function pointerTypes(source: HTMLElement): readonly PointerType[] | undefined {
		const options = handleOptionsByElement.get(source);

		return options?.pointer === false
			? []
			: (read(options?.pointerTypes) ?? defaultPointerTypes());
	}

	function activationStyle(element: HTMLElement, type: ActivationStyle): () => void {
		return applyActivationStyle(element, type, pointerTypes(element)?.includes('touch') ?? true);
	}

	function releaseHandle(element: HTMLElement): void {
		handleCleanups.get(element)?.();
		handleCleanups.delete(element);
	}

	/** Makes a handle a source of its item's drag, once; the styles come off in reverse order. */
	function connectHandle(id: Id, element: HTMLElement): void {
		releaseHandle(element);

		const options = handleOptionsByElement.get(element) ?? {};
		const pointerCleanup = draggable(id).handle(element) ?? noop;
		const keyboardCleanup = options.keyboard === false ? noop : keyboard(id, element, true);
		const activationStyleCleanup =
			options.pointer === false ? noop : activationStyle(element, 'handle');

		handleCleanups.set(element, () => {
			activationStyleCleanup();
			keyboardCleanup();
			pointerCleanup();
		});
	}

	/** Makes the item its own drag source again once it has no handles. */
	function restoreItemSource(id: Id, options: SortableItemOptions): void {
		const item = nodes.get(id);

		if (!item || hasHandles(id)) return;
		if (options.keyboard !== false && !itemKeyboardCleanups.has(id)) {
			itemKeyboardCleanups.set(id, keyboard(id, item, false));
		}

		if (options.pointer !== false && !itemActivationStyleCleanups.has(id)) {
			itemActivationStyleCleanups.set(id, activationStyle(item, 'item'));
		}
	}

	function releaseItemSource(id: Id): void {
		itemKeyboardCleanups.get(id)?.();
		itemKeyboardCleanups.delete(id);
		itemActivationStyleCleanups.get(id)?.();
		itemActivationStyleCleanups.delete(id);
	}

	return {
		nodes: nodes as ReadonlyMap<Id, HTMLElement>,
		pointerTypes,
		item:
			(id: Id, itemOptions: SortableItemOptions = {}): Attachment<HTMLElement> =>
			(element) =>
				untrack(() => {
					if (nodes.has(id)) {
						throw new Error(`Sortable item "${String(id)}" is already registered.`);
					}

					nodes.set(id, element);
					itemOptionsById.set(id, itemOptions);
					element.setAttribute('data-ui-sortable-item', '');
					element.setAttribute('data-sortable-id', String(id));
					const source = draggable(id);
					const targetAttachment =
						itemOptions.pointer === false ? source.targetOnly : source.target;
					const targetCleanup = targetAttachment(element) ?? noop;
					const registeredHandles = handleNodes.get(id);

					if (registeredHandles?.size) {
						element.setAttribute('data-ui-sortable-has-handle', '');

						for (const handle of registeredHandles) connectHandle(id, handle);
					} else {
						restoreItemSource(id, itemOptions);
					}

					return () => {
						try {
							detached(id);
						} finally {
							for (const handle of handleNodes.get(id) ?? []) releaseHandle(handle);

							releaseItemSource(id);
							targetCleanup();
							nodes.delete(id);
							itemOptionsById.delete(id);
							element.removeAttribute('data-ui-sortable-item');
							element.removeAttribute('data-sortable-id');
							element.removeAttribute('data-ui-sortable-has-handle');
						}
					};
				}),
		handle:
			(id: Id, handleOptions: SortableHandleOptions = {}): Attachment<HTMLElement> =>
			(element) =>
				untrack(() => {
					let registered = handleNodes.get(id);

					if (!registered) {
						registered = new SvelteSet();
						handleNodes.set(id, registered);
					}

					registered.add(element);
					handleOptionsByElement.set(element, handleOptions);
					element.setAttribute('data-ui-sortable-handle', '');
					nodes.get(id)?.setAttribute('data-ui-sortable-has-handle', '');
					releaseItemSource(id);

					if (nodes.has(id)) connectHandle(id, element);

					return () => {
						releaseHandle(element);
						handleOptionsByElement.delete(element);
						registered?.delete(element);
						element.removeAttribute('data-ui-sortable-handle');

						if (registered?.size === 0) {
							handleNodes.delete(id);
							nodes.get(id)?.removeAttribute('data-ui-sortable-has-handle');
							restoreItemSource(id, itemOptionsById.get(id) ?? {});
						}
					};
				}),
		destroy(): void {
			for (const cleanup of handleCleanups.values()) cleanup();
			for (const cleanup of itemKeyboardCleanups.values()) cleanup();
			for (const cleanup of itemActivationStyleCleanups.values()) cleanup();
			handleCleanups.clear();
			itemKeyboardCleanups.clear();
			itemActivationStyleCleanups.clear();
			nodes.clear();
			handleNodes.clear();
			handleOptionsByElement.clear();
			itemOptionsById.clear();
		}
	};
}
