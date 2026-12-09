import type { DragActivation, DragModifier, Point } from './types.js';

export function distance(pixels: number): DragActivation {
	if (!Number.isFinite(pixels) || pixels < 0) {
		throw new RangeError('Drag activation distance must be a non-negative finite number.');
	}

	return { distance: pixels };
}

export function restrictToAxis(axis: 'horizontal' | 'vertical'): DragModifier {
	return ({ proposed }) =>
		axis === 'horizontal' ? { x: proposed.x, y: 0 } : { x: 0, y: proposed.y };
}

export function snapToGrid(size: number | Point): DragModifier {
	const grid = typeof size === 'number' ? { x: size, y: size } : size;

	if (grid.x <= 0 || grid.y <= 0) throw new RangeError('Drag grid sizes must be positive.');

	return ({ proposed }) => ({
		x: Math.round(proposed.x / grid.x) * grid.x,
		y: Math.round(proposed.y / grid.y) * grid.y
	});
}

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
