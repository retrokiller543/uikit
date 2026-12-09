import type { FloatingCorner, FloatingPlacement, FloatingSide } from './types.js';

/** A position in CSS pixels. */
type Point = { x: number; y: number };

/** Result of {@link computeFloatingPosition}. Coordinates are viewport pixels for the layer's top-left corner. */
export type FloatingPosition = {
	/** Left edge of the layer, in viewport pixels. */
	x: number;
	/** Top edge of the layer, in viewport pixels. */
	y: number;
	/** Placement actually used, which differs from the preferred one when it flipped. */
	placement: FloatingPlacement;
	/** Arrow offset from the layer's left edge, in pixels. Set for `top` and `bottom` placements only. */
	arrowX?: number;
	/** Arrow offset from the layer's top edge, in pixels. Set for `left` and `right` placements only. */
	arrowY?: number;
};

function isCorner(placement: FloatingPlacement): placement is FloatingCorner {
	return placement.includes('-');
}

function pointFor(
	placement: FloatingPlacement,
	anchor: DOMRect,
	layer: DOMRect,
	offset: number
): Point {
	switch (placement) {
		case 'top':
			return {
				x: anchor.left + (anchor.width - layer.width) / 2,
				y: anchor.top - layer.height - offset
			};
		case 'right':
			return {
				x: anchor.right + offset,
				y: anchor.top + (anchor.height - layer.height) / 2
			};
		case 'bottom':
			return {
				x: anchor.left + (anchor.width - layer.width) / 2,
				y: anchor.bottom + offset
			};
		case 'left':
			return {
				x: anchor.left - layer.width - offset,
				y: anchor.top + (anchor.height - layer.height) / 2
			};
		case 'top-left':
			return {
				x: anchor.left - layer.width - offset,
				y: anchor.top - layer.height - offset
			};
		case 'top-right':
			return {
				x: anchor.right + offset,
				y: anchor.top - layer.height - offset
			};
		case 'bottom-left':
			return {
				x: anchor.left - layer.width - offset,
				y: anchor.bottom + offset
			};
		case 'bottom-right':
			return {
				x: anchor.right + offset,
				y: anchor.bottom + offset
			};
	}
}

function overflow(
	placement: FloatingPlacement,
	point: Point,
	layer: DOMRect,
	padding: number,
	viewport: DOMRect
): number {
	const horizontal =
		Math.max(0, viewport.left + padding - point.x) +
		Math.max(0, point.x + layer.width + padding - viewport.right);
	const vertical =
		Math.max(0, viewport.top + padding - point.y) +
		Math.max(0, point.y + layer.height + padding - viewport.bottom);

	if (isCorner(placement)) return horizontal + vertical;
	if (placement === 'top' || placement === 'bottom') return vertical;

	return horizontal;
}

function oppositeSide(side: FloatingSide): FloatingSide {
	switch (side) {
		case 'top':
			return 'bottom';
		case 'right':
			return 'left';
		case 'bottom':
			return 'top';
		case 'left':
			return 'right';
	}
}

function sideOrder(preferred: FloatingSide): FloatingPlacement[] {
	const perpendicular: FloatingSide[] =
		preferred === 'top' || preferred === 'bottom' ? ['right', 'left'] : ['top', 'bottom'];

	return [preferred, oppositeSide(preferred), ...perpendicular];
}

function cornerOrder(preferred: FloatingCorner): FloatingPlacement[] {
	const [vertical, horizontal] = preferred.split('-') as ['top' | 'bottom', 'left' | 'right'];
	const oppositeVertical = vertical === 'top' ? 'bottom' : 'top';
	const oppositeHorizontal = horizontal === 'left' ? 'right' : 'left';

	return [
		preferred,
		`${oppositeVertical}-${horizontal}`,
		`${vertical}-${oppositeHorizontal}`,
		`${oppositeVertical}-${oppositeHorizontal}`
	];
}

function placementOrder(preferred: FloatingPlacement): FloatingPlacement[] {
	return isCorner(preferred) ? cornerOrder(preferred) : sideOrder(preferred);
}

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(Math.max(value, minimum), Math.max(minimum, maximum));
}

/**
 * Places a layer next to an anchor and keeps it in the viewport. Tries the preferred placement,
 * then its opposite and the perpendicular ones (corners try the other three corners) and takes the
 * first that fits inside the viewport padding, else the one overflowing least. The result is then
 * clamped into the padded viewport. All rectangles and the returned coordinates share one
 * coordinate space (viewport pixels).
 *
 * @param anchor Rectangle of the element the layer attaches to.
 * @param layer Measured size of the layer.
 * @param preferred Placement to try first.
 * @param offset Gap between anchor and layer, in pixels.
 * @param viewportPadding Minimum distance kept from the viewport edges, in pixels.
 * @param viewport Visible area to fit into.
 * @returns The layer's position, the placement used and, for side placements, an arrow offset.
 */
export function computeFloatingPosition(
	anchor: DOMRect,
	layer: DOMRect,
	preferred: FloatingPlacement,
	offset: number,
	viewportPadding: number,
	viewport: DOMRect
): FloatingPosition {
	const candidates = placementOrder(preferred).map((placement) => {
		const point = pointFor(placement, anchor, layer, offset);

		return {
			placement,
			point,
			overflow: overflow(placement, point, layer, viewportPadding, viewport)
		};
	});
	const selected =
		candidates.find((candidate) => candidate.overflow === 0) ??
		candidates.reduce((best, candidate) => (candidate.overflow < best.overflow ? candidate : best));
	const x = clamp(
		selected.point.x,
		viewport.left + viewportPadding,
		viewport.right - layer.width - viewportPadding
	);
	const y = clamp(
		selected.point.y,
		viewport.top + viewportPadding,
		viewport.bottom - layer.height - viewportPadding
	);

	if (isCorner(selected.placement)) {
		return { placement: selected.placement, x, y };
	}

	if (selected.placement === 'top' || selected.placement === 'bottom') {
		return {
			placement: selected.placement,
			x,
			y,
			arrowX: clamp(anchor.left + anchor.width / 2 - x - 4, 8, layer.width - 16)
		};
	}

	return {
		placement: selected.placement,
		x,
		y,
		arrowY: clamp(anchor.top + anchor.height / 2 - y - 4, 8, layer.height - 16)
	};
}
