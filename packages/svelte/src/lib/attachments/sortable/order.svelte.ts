import type {
	OrderController,
	OrderControllerOptions,
	ReorderIntent,
	SortableId
} from './types.js';

/**
 * Creates the bridge between a sortable and your data. Pass `items` to read the current id order
 * and `move` to apply a requested reorder; the controller tracks `pending` and `error` reactively
 * and refuses overlapping moves. Hand the result to `createSortable({ order })`, or call
 * `order.move(id, index)` directly from your own controls.
 */
export function createOrderController<Id extends SortableId>(
	options: OrderControllerOptions<Id>
): OrderController<Id> {
	let pending = $state(false);
	let error = $state.raw<unknown>(undefined);

	function intent(activeId: Id, requestedIndex: number): ReorderIntent<Id> {
		const ids = options.items();
		const fromIndex = ids.indexOf(activeId);

		if (fromIndex < 0) throw new Error(`Cannot reorder unknown item "${String(activeId)}".`);

		const toIndex = Math.min(Math.max(0, requestedIndex), Math.max(0, ids.length - 1));
		const withoutActive = ids.filter((id) => id !== activeId);
		const beforeId = withoutActive[toIndex];
		const afterId = withoutActive[toIndex - 1];

		return { activeId, fromIndex, toIndex, beforeId, afterId };
	}

	return {
		get ids() {
			return options.items();
		},
		get pending() {
			return pending;
		},
		get error() {
			return error;
		},
		intent,
		async move(activeId, toIndex) {
			if (pending) throw new Error('Cannot reorder while another reorder mutation is pending.');

			const next = intent(activeId, toIndex);

			if (next.fromIndex === next.toIndex) return;

			pending = true;
			error = undefined;

			try {
				await options.move(next);
			} catch (moveError) {
				error = moveError;
				throw moveError;
			} finally {
				pending = false;
			}
		}
	};
}
