import type { Point } from '@tosic/uikit-core/attachments';
import { autoScrollStep, scrollExtent, type AutoScrollSettings } from './autoScroll.js';
import type { SortableOrientation } from './types.js';

/** Where the top-left of the zone's content is in the viewport, whoever scrolls: page, ancestor or zone. */
function contentOrigin(zone: HTMLElement): Point {
	const rect = zone.getBoundingClientRect();

	return { x: rect.left - zone.scrollLeft, y: rect.top - zone.scrollTop };
}

/**
 * Follows the zone's content while a pointer drags, and edge-scrolls the zone when `settings` says
 * so. All scrolling is measured the same way, as the distance the content moved since the last
 * look, so a step of the auto-scroll and the `scroll` event it causes count once. `shift` receives
 * each distance (positive when scrolling forward), and `update` then runs with the pointer.
 */
export function createDragScroll(
	orientation: () => SortableOrientation,
	settings: () => AutoScrollSettings | undefined,
	shift: (delta: Point) => void,
	update: (pointer: Point) => void
) {
	const listenerOptions = { capture: true, passive: true };
	let zone: HTMLElement | undefined;
	let origin: Point = { x: 0, y: 0 };
	let extent: Point = { x: 0, y: 0 };
	let pointer: Point | undefined;
	let frame: number | undefined;

	function follow(): boolean {
		if (!zone) return false;

		const next = contentOrigin(zone);
		const delta = { x: origin.x - next.x, y: origin.y - next.y };

		if (delta.x === 0 && delta.y === 0) return false;

		origin = next;
		shift(delta);

		return true;
	}

	function settle(): void {
		if (pointer && follow()) update(pointer);
	}

	function autoScroll(): void {
		const current = settings();

		frame = undefined;

		if (!current || !zone || !pointer) return;
		if (!autoScrollStep(zone, pointer, orientation(), current, extent)) return;

		settle();
		frame = requestAnimationFrame(autoScroll);
	}

	return {
		/** Starts following `element`. Call when the item rectangles are measured. */
		start(element: HTMLElement | undefined): void {
			if (!element) return;

			zone = element;
			origin = contentOrigin(element);
			extent = scrollExtent(element);
			element.ownerDocument.addEventListener('scroll', settle, listenerOptions);
		},
		/** Takes the new pointer position, catches up with any scrolling and updates once. */
		move(point: Point): void {
			pointer = point;
			follow();

			if (frame === undefined && settings()) frame = requestAnimationFrame(autoScroll);

			update(point);
		},
		/** Catches up with scrolling whose `scroll` event has not fired yet. */
		settle,
		/** Ends the drag: stops scrolling and listening. */
		stop(): void {
			if (frame !== undefined) cancelAnimationFrame(frame);

			zone?.ownerDocument.removeEventListener('scroll', settle, listenerOptions);
			frame = undefined;
			pointer = undefined;
			zone = undefined;
		}
	};
}
