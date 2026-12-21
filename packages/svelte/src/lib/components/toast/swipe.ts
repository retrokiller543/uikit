import { createDraggable, type Point } from '@tosic/uikit-core/attachments';
import type { Attachment } from 'svelte/attachments';
import type { ToastPosition } from './types.js';

/** What a swipe needs from its toast. */
export type SwipeOptions = {
	/** Where the toaster sits: a toast is swiped toward those edges. */
	position: () => ToastPosition;
	/** Runs when a swipe starts and when it ends in any way. */
	onswipe: (swiping: boolean) => void;
	/** Runs when a swipe went far or fast enough. */
	ondismiss: () => void;
};

/** Pixels after which letting go dismisses the toast. */
const DISTANCE = 45;
/** Pixels per millisecond, from press to release, above which a shorter swipe dismisses it too. */
const SPEED = 0.11;

const names = { x: ['left', 'right'], y: ['up', 'down'] } as const;

/** The way to the toaster's edges on each axis: 1 is right or down, and 0 no way out. */
function wayOut(position: ToastPosition, element: HTMLElement): Point {
	const [edge, side] = position.split('-');
	const rtl = getComputedStyle(element).direction === 'rtl';

	return {
		x: side === 'center' ? 0 : (side === 'end') === rtl ? -1 : 1,
		y: edge === 'top' ? -1 : 1
	};
}

/** Whether a mouse is pressed on selectable text, where dragging selects. */
function selectsText(target: Element, { pointerType, clientX, clientY }: PointerEvent): boolean {
	if (pointerType !== 'mouse' || getComputedStyle(target).userSelect === 'none') return false;

	return [...target.childNodes].some((node) => {
		const range = document.createRange();

		if (node.nodeType !== Node.TEXT_NODE) return false;

		range.selectNode(node);

		return [...range.getClientRects()].some(
			({ left, right, top, bottom }) =>
				clientX >= left && clientX <= right && clientY >= top && clientY <= bottom
		);
	});
}

/**
 * Stops the click that the press of this pointer ends in. Needed when a swipe is given up before the
 * pointer is released, as when its toast closes: the browser then clicks whatever holds both places.
 * A click that names another pointer goes through, as one of the keyboard does in browsers that give
 * it the pointer id -1. One that names no pointer, as in older browsers, is stopped too.
 */
function swallowClick(pointerId: number): void {
	const listeners = new AbortController();
	const options = { capture: true, signal: listeners.signal };
	const stopAfterClick = (event: PointerEvent) => {
		if (event.pointerId === pointerId) setTimeout(() => listeners.abort());
	};

	window.addEventListener('pointerup', stopAfterClick, options);
	window.addEventListener('pointercancel', stopAfterClick, options);
	window.addEventListener(
		'click',
		(event) => {
			if (event instanceof PointerEvent && event.pointerId !== pointerId) return;

			event.preventDefault();
			event.stopImmediatePropagation();
		},
		options
	);
}

/**
 * Lets a toast be swiped away toward the edges its toaster sits at, along the axis the swipe starts
 * on. It writes the distance to `--ui-toast-swipe-x` or `-y` and marks the toast `data-swiping`. A
 * dismissed toast keeps the distance and gets `data-swipe-direction`, so that its exit can go on from
 * there; otherwise the distance goes back to 0.
 *
 * The drag captures the pointer when it is pressed, and the click then goes to the toast. So a press
 * on a label, another focusable element or one with `draggable="true"` does not start one; buttons,
 * links and inputs never do.
 */
export function swipeAway({ position, onswipe, ondismiss }: SwipeOptions): Attachment<HTMLElement> {
	return (element) => {
		let way: Point;
		let axis: 'x' | 'y' | undefined;
		let distance = 0;
		let pressedAt = 0;
		let blocked = false;

		function press(event: PointerEvent): void {
			const target = event.target as Element;

			blocked =
				target.closest('label, [tabindex], [draggable="true"]') !== element ||
				selectsText(target, event);
		}

		/** A browser drags images by itself, which would cancel the swipe. */
		function keepImage(event: DragEvent): void {
			const { target } = event;

			if (!blocked && target instanceof HTMLImageElement && !target.closest('a')) {
				event.preventDefault();
			}
		}

		function stop(): void {
			element.removeAttribute('data-swiping');
			onswipe(false);
		}

		function springBack(): void {
			stop();

			if (axis) element.style.setProperty(`--ui-toast-swipe-${axis}`, '0px');
		}

		const drag = createDraggable({
			disabled: () => blocked,
			onStart({ originalEvent }) {
				way = wayOut(position(), element);
				axis = undefined;
				distance = 0;
				pressedAt = originalEvent.timeStamp;
				element.setAttribute('data-swiping', '');
				onswipe(true);
			},
			onMove({ movement }) {
				axis ??= Math.abs(movement.x) > Math.abs(movement.y) ? 'x' : 'y';
				distance = Math.max(0, movement[axis] * way[axis]);
				element.style.setProperty(`--ui-toast-swipe-${axis}`, `${distance * way[axis]}px`);
			},
			onEnd({ originalEvent }) {
				const speed = distance / (originalEvent.timeStamp - pressedAt);

				if (!axis || (distance < DISTANCE && !(speed > SPEED))) {
					springBack();

					return;
				}

				stop();
				element.setAttribute('data-swipe-direction', names[axis][way[axis] < 0 ? 0 : 1]);
				ondismiss();
			},
			onCancel({ originalEvent }) {
				springBack();

				if (originalEvent.type === 'pointermove') swallowClick(originalEvent.pointerId);
			}
		});

		element.addEventListener('pointerdown', press, true);
		element.addEventListener('dragstart', keepImage);

		const detach = drag.target(element);

		return () => {
			element.removeEventListener('pointerdown', press, true);
			element.removeEventListener('dragstart', keepImage);
			detach?.();
			drag.destroy();
		};
	};
}
