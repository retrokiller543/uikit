import type { Point } from '@tosic/uikit-core/attachments';
import { rtl } from './keyboard.js';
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
export function scrollExtent(zone: HTMLElement): Point {
	return {
		x: Math.max(0, zone.scrollWidth - zone.clientWidth),
		y: Math.max(0, zone.scrollHeight - zone.clientHeight)
	};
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
 * Scrolls the zone one step toward the edge the pointer is near, within `extent`. A right-to-left
 * zone starts at 0 and scrolls left to a negative `scrollLeft`. Returns whether it moved.
 */
export function autoScrollStep(
	zone: HTMLElement,
	pointer: Point,
	orientation: SortableOrientation,
	settings: AutoScrollSettings,
	extent: Point
): boolean {
	const vertical = orientation === 'vertical';
	const rect = zone.getBoundingClientRect();
	const speed = vertical
		? scrollSpeed(pointer.y, rect.top, rect.bottom, settings)
		: scrollSpeed(pointer.x, rect.left, rect.right, settings);

	if (speed === 0) return false;

	const before = vertical ? zone.scrollTop : zone.scrollLeft;
	const limit = vertical ? extent.y : extent.x;
	const lowest = !vertical && rtl(zone) ? -limit : 0;
	const requested = Math.min(Math.max(lowest, before + speed), lowest + limit);

	zone.scrollTo(vertical ? zone.scrollLeft : requested, vertical ? requested : zone.scrollTop);

	return (vertical ? zone.scrollTop : zone.scrollLeft) !== before;
}
