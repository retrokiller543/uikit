import type { Point } from '@tosic/uikit-core/attachments';
import type { SortableAutoScrollOptions, SortableOrientation } from './types.js';

export type AutoScrollSettings = Required<SortableAutoScrollOptions>;

/** Fills in the `autoScroll` defaults; undefined when auto-scrolling is off. */
export function resolveAutoScroll(
	value: boolean | SortableAutoScrollOptions | undefined
): AutoScrollSettings | undefined {
	if (!value) return undefined;

	const configured = typeof value === 'object' ? value : {};

	return {
		edge: Math.max(1, configured.edge ?? 32),
		maxSpeed: Math.max(1, configured.maxSpeed ?? 18)
	};
}

/** How far the zone can scroll, measured when a drag begins so auto-scroll never goes further. */
export function scrollExtent(zone: HTMLElement | undefined): Point {
	return zone
		? {
				x: Math.max(0, zone.scrollWidth - zone.clientWidth),
				y: Math.max(0, zone.scrollHeight - zone.clientHeight)
			}
		: { x: 0, y: 0 };
}

/**
 * Scroll speed for a pointer at `position` between `start` and `end`: zero outside the edge band,
 * ramping up to `maxSpeed` at the edge itself. Negative speeds scroll back.
 */
function scrollSpeed(
	position: number,
	start: number,
	end: number,
	settings: AutoScrollSettings
): number {
	if (position < start + settings.edge) {
		return -settings.maxSpeed * Math.min(1, (start + settings.edge - position) / settings.edge);
	}
	if (position > end - settings.edge) {
		return settings.maxSpeed * Math.min(1, (position - (end - settings.edge)) / settings.edge);
	}

	return 0;
}

/**
 * Scrolls the zone one step toward the edge the pointer is near, within `extent`. Returns how far
 * it actually moved, or undefined when it did not move.
 */
export function autoScrollStep(
	zone: HTMLElement,
	pointer: Point,
	orientation: SortableOrientation,
	settings: AutoScrollSettings,
	extent: Point
): Point | undefined {
	const vertical = orientation === 'vertical';
	const rect = zone.getBoundingClientRect();
	const speed = vertical
		? scrollSpeed(pointer.y, rect.top, rect.bottom, settings)
		: scrollSpeed(pointer.x, rect.left, rect.right, settings);

	if (speed === 0) return undefined;

	const before = vertical ? zone.scrollTop : zone.scrollLeft;
	const requested = Math.min(Math.max(0, before + speed), vertical ? extent.y : extent.x);

	zone.scrollTo(vertical ? zone.scrollLeft : requested, vertical ? requested : zone.scrollTop);

	const moved = (vertical ? zone.scrollTop : zone.scrollLeft) - before;

	if (moved === 0) return undefined;

	return vertical ? { x: 0, y: moved } : { x: moved, y: 0 };
}
