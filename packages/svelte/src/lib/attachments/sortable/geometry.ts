import type { Point } from '@tosic/uikit-core/attachments';
import type { ReorderIntent, SortableId, SortableOrientation } from './types.js';

/**
 * Insertion index along one row or column: the first other item whose midpoint lies past the
 * point, in visual order. Under right-to-left writing (`rtl`) a row runs right to left; a column
 * ignores it.
 */
export function linearIndexAt<Id extends SortableId>(
	others: readonly Id[],
	rectOf: (id: Id) => DOMRectReadOnly | undefined,
	orientation: SortableOrientation,
	rtl: boolean,
	point: Point
): number {
	const vertical = orientation === 'vertical';
	const reversed = rtl && !vertical;
	const coordinate = vertical ? point.y : point.x;

	for (let index = 0; index < others.length; index += 1) {
		const rect = rectOf(others[index]);

		if (!rect) continue;

		const midpoint = vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2;

		if (reversed ? coordinate > midpoint : coordinate < midpoint) return index;
	}

	return others.length;
}

function distanceToVerticalEdge(point: Point, x: number, top: number, bottom: number): number {
	const dx = point.x - x;
	const closestY = Math.min(Math.max(point.y, top), bottom);
	const dy = point.y - closestY;

	return dx * dx + dy * dy;
}

/**
 * Insertion index in a wrapped layout such as a grid: the slot edge, left or right of another
 * item, nearest the dragged item's centre. The left edge comes before the item, or after it when
 * rows run right to left (`rtl`).
 */
export function wrappedIndexAt<Id extends SortableId>(
	others: readonly Id[],
	rects: ReadonlyMap<Id, DOMRectReadOnly>,
	activeRect: DOMRectReadOnly | undefined,
	rtl: boolean,
	movement: Point
): number {
	if (!activeRect || others.length === 0) return 0;

	const point = {
		x: activeRect.left + activeRect.width / 2 + movement.x,
		y: activeRect.top + activeRect.height / 2 + movement.y
	};
	const candidates = others.flatMap((candidateId, index) => {
		const rect = rects.get(candidateId);

		if (!rect) return [];

		const [before, after] = rtl ? [rect.right, rect.left] : [rect.left, rect.right];

		return [
			{ index, distance: distanceToVerticalEdge(point, before, rect.top, rect.bottom) },
			{ index: index + 1, distance: distanceToVerticalEdge(point, after, rect.top, rect.bottom) }
		];
	});

	return candidates.reduce(
		(closest, candidate) => (candidate.distance < closest.distance ? candidate : closest),
		{ index: 0, distance: Number.POSITIVE_INFINITY }
	).index;
}

/**
 * How far each item shifts so the list looks reordered: the active item follows the pointer and
 * every displaced item moves onto the slot it will occupy.
 */
export function calculateOffsets<Id extends SortableId>(
	ids: readonly Id[],
	intent: ReorderIntent<Id>,
	rects: ReadonlyMap<Id, DOMRectReadOnly>,
	movement: Point
): Map<Id, Point> {
	const next = new Map<Id, Point>();
	const projected = ids.filter((id) => id !== intent.activeId);
	projected.splice(intent.toIndex, 0, intent.activeId);

	for (const id of ids) {
		let value: Point = { x: 0, y: 0 };

		if (id === intent.activeId) {
			value = movement;
		} else {
			const fromIndex = ids.indexOf(id);
			const toIndex = projected.indexOf(id);
			const current = rects.get(id);
			const target = rects.get(ids[toIndex]);

			if (fromIndex !== toIndex && current && target) {
				value = { x: target.left - current.left, y: target.top - current.top };
			}
		}

		next.set(id, value);
	}

	return next;
}
