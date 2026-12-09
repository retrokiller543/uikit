import type { DragActivation, DragModifier, Point } from './types.js';

/**
 * Builds a {@link DragActivation} requiring the pointer to travel `pixels` (in CSS pixels,
 * measured in a straight line from pointer down) before a drag starts. Until then no drag
 * callbacks fire and a plain click still goes through.
 *
 * @param pixels Non-negative finite distance. Throws a `RangeError` otherwise.
 */
export function distance(pixels: number): DragActivation {
	if (!Number.isFinite(pixels) || pixels < 0) {
		throw new RangeError('Drag activation distance must be a non-negative finite number.');
	}

	return { distance: pixels };
}

/**
 * Drag modifier that constrains movement to one axis by zeroing the other axis of the movement.
 *
 * @param axis `'horizontal'` keeps only x movement, `'vertical'` keeps only y movement.
 */
export function restrictToAxis(axis: 'horizontal' | 'vertical'): DragModifier {
	return ({ proposed }) =>
		axis === 'horizontal' ? { x: proposed.x, y: 0 } : { x: 0, y: proposed.y };
}

/**
 * Drag modifier that rounds the movement to the nearest multiple of the grid size, in CSS
 * pixels. Snapping applies to the offset from the drag origin, not to absolute page positions.
 *
 * Chaining it with `restrictToParent()` does not snap inside the surface: snapping after clamping
 * can push the target past the edge, and clamping after snapping leaves it off the grid at the
 * edge. Use {@link snapToGridInParent} for that.
 *
 * @param size One size for both axes, or a point with a separate size per axis. Throws a
 * `RangeError` unless both sizes are greater than zero.
 */
export function snapToGrid(size: number | Point): DragModifier {
	const grid = typeof size === 'number' ? { x: size, y: size } : size;

	if (grid.x <= 0 || grid.y <= 0) throw new RangeError('Drag grid sizes must be positive.');

	return ({ proposed }) => ({
		x: Math.round(proposed.x / grid.x) * grid.x,
		y: Math.round(proposed.y / grid.y) * grid.y
	});
}

/**
 * Drag modifier that snaps the movement to the grid, like `snapToGrid`, while keeping the target
 * inside the drag surface, like `restrictToParent`: the target rests on the nearest grid position
 * inside the surface. The surface is measured as for `restrictToParent`. When no grid position
 * fits inside, the movement is clamped as `restrictToParent` would clamp it; when no surface
 * rectangle is available it only snaps. Adding `restrictToParent()` to the chain, in either
 * order, does not change the result.
 *
 * @param size One size for both axes, or a point with a separate size per axis, measured from
 * the drag origin. Throws a `RangeError` unless both sizes are greater than zero.
 *
 * @example
 * // Moves in 24px steps and never leaves the surface (or the target's parent).
 * const drag = createDraggable({ modifiers: [snapToGridInParent(24)] });
 */
export function snapToGridInParent(size: number | Point): DragModifier {
	const grid = typeof size === 'number' ? { x: size, y: size } : size;

	if (grid.x <= 0 || grid.y <= 0) throw new RangeError('Drag grid sizes must be positive.');

	return ({ proposed, targetRect, surfaceRect }) => {
		// Clamps to the bounds, rounds to the grid, then steps back inside when rounding crossed
		// an edge. Keeps the clamped value when no grid position fits.
		const snap = (axis: 'x' | 'y', start: 'left' | 'top', end: 'right' | 'bottom') => {
			const step = grid[axis];
			const min = surfaceRect ? surfaceRect[start] - targetRect[start] : -Infinity;
			const max = surfaceRect ? surfaceRect[end] - targetRect[end] : Infinity;
			const clamped = Math.min(Math.max(proposed[axis], min), max);
			let snapped = Math.round(clamped / step) * step;

			if (snapped > max) snapped -= step;
			else if (snapped < min) snapped += step;

			return snapped < min || snapped > max ? clamped : snapped;
		};

		return { x: snap('x', 'left', 'right'), y: snap('y', 'top', 'bottom') };
	};
}

/**
 * Drag modifier that keeps the dragged target inside the drag surface. The surface is
 * `DraggableOptions.surface` when provided, otherwise the target's parent element, measured when
 * the drag starts. Place it before modifiers that should see the clamped movement. When no
 * surface rectangle is available the movement is left unchanged.
 *
 * Chaining it with `snapToGrid` does not snap inside the surface: in either order the target can
 * end up past the edge or off the grid. Use {@link snapToGridInParent} for that.
 */
export function restrictToParent(): DragModifier {
	return ({ proposed, targetRect, surfaceRect }) => {
		if (!surfaceRect) return proposed;

		return {
			x: Math.min(
				Math.max(proposed.x, surfaceRect.left - targetRect.left),
				surfaceRect.right - targetRect.right
			),
			y: Math.min(
				Math.max(proposed.y, surfaceRect.top - targetRect.top),
				surfaceRect.bottom - targetRect.bottom
			)
		};
	};
}
