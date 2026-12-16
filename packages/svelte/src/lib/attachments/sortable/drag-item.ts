import type { PointerType } from '@tosic/uikit-core/attachments';
import type { Attachment } from 'svelte/attachments';
import type { SortableController, SortableId } from './types.js';

/** Pointer types that start a drag without taking over touch scrolling. */
export const touchFreePointers: readonly PointerType[] = ['mouse', 'pen'];

/**
 * Makes `element` an item of the sortable whose drag starts elsewhere, then attaches `source`, the
 * attachment that starts it, when there is one. Returns a cleanup that detaches both.
 */
export function dragItem<Id extends SortableId>(
	sortable: SortableController<Id>,
	id: Id,
	element: HTMLElement,
	source?: Attachment<HTMLElement>
): () => void {
	const cleanups = [
		sortable.item(id, { pointer: false, keyboard: false })(element),
		source?.(element)
	];

	return () => {
		for (const cleanup of cleanups) cleanup?.();
	};
}
