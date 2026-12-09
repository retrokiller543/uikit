import { computeFloatingPosition } from '@tosic/uikit-core/floating';
import './floating.css';
import type { FloatingLayerController, FloatingLayerOptions } from './types.js';

const px = (value: number) => `${Math.round(value)}px`;
const length = (value: number | string | undefined) =>
	typeof value === 'number' ? `${value}px` : (value ?? '');

/**
 * Turns an element into an anchored floating layer on the native Popover API, and returns its
 * controller. Nothing is shown until `update` receives an anchor with `open` not `false`; the layer
 * then enters the top layer, is positioned against the anchor with flip and viewport clamping, and
 * follows window and visual viewport resize and scroll and size changes of the anchor and itself.
 * It gets `data-placement` for the placement used and `data-ready` once positioned; a direct
 * `[data-ui-floating-arrow]` child is moved to point at the anchor, and with `maxHeight` it gets
 * `data-scroll` and its direct `[data-ui-floating-content]` child scrolls.
 *
 * When the browser closes the layer (Escape or light dismiss) `onDismiss` reports why. Whenever it
 * closes with focus inside, focus returns to the anchor, unless an outside press closed it; a press
 * on the anchor itself leaves the closing to the anchor's own click handler. The element is the
 * caller's: render it in place, right after its trigger, so `'auto'` layers opened inside it keep
 * it open. Components use the {@link floatingLayer} attachment; call this directly only for an
 * element built imperatively, and call `destroy()` on cleanup.
 *
 * @example
 * ```ts
 * const layer = createFloatingLayer(panel);
 * layer.update({ anchor: button, placement: 'bottom', onDismiss: () => (open = false) });
 * // later: layer.destroy();
 * ```
 */
export function createFloatingLayer(element: HTMLElement): FloatingLayerController {
	const doc = element.ownerDocument;
	const win = doc.defaultView ?? window;
	let options: FloatingLayerOptions = { anchor: undefined };
	let observer: ResizeObserver | undefined;
	let hiding = false;
	let destroyed = false;
	let escape = false;
	let pressedOutside = false;
	let pressedAnchor = false;
	let focusInside = false;

	const isOpen = () => element.matches(':popover-open');

	const reposition = () => {
		const anchor = options.anchor;

		if (!anchor || !isOpen()) return;

		const visual = win.visualViewport;
		const viewport = new DOMRect(
			visual?.offsetLeft ?? 0,
			visual?.offsetTop ?? 0,
			visual?.width ?? win.innerWidth,
			visual?.height ?? win.innerHeight
		);
		const padding = Math.max(0, options.viewportPadding ?? 8);
		const anchorRect = anchor.getBoundingClientRect();
		const style = element.style;

		// Set before measuring: the width limits decide the size being placed.
		style.minWidth = options.matchAnchorWidth ? px(anchorRect.width) : '';
		style.setProperty('--_floating-available-width', px(Math.max(0, viewport.width - padding * 2)));
		style.setProperty(
			'--_floating-available-height',
			px(Math.max(0, viewport.height - padding * 2))
		);

		const position = computeFloatingPosition(
			anchorRect,
			element.getBoundingClientRect(),
			options.placement ?? 'top',
			Math.max(0, options.offset ?? 8),
			padding,
			viewport
		);
		const arrow = element.querySelector<HTMLElement>(':scope > [data-ui-floating-arrow]');

		element.dataset.placement = position.placement;
		style.left = px(position.x);
		style.top = px(position.y);

		if (arrow) {
			arrow.style.left = position.arrowX === undefined ? '' : px(position.arrowX);
			arrow.style.top = position.arrowY === undefined ? '' : px(position.arrowY);
		}

		element.dataset.ready = '';
	};

	// Flags read when the layer closes: was it Escape, an outside press, a press on the anchor?
	const onKey = (event: KeyboardEvent) => {
		escape = event.key === 'Escape';
		// The browser acts on the key after every listener ran; forget it before the next one.
		if (escape) setTimeout(() => (escape = false));
	};
	const onPress = (event: PointerEvent) => {
		const target = event.target as Node;

		pressedOutside = !element.contains(target);
		pressedAnchor = !!options.anchor?.contains(target);
	};
	const onRelease = () => setTimeout(() => (pressedOutside = pressedAnchor = false));
	const onFocusIn = () => (focusInside = true);
	// Focus lost to nothing (removed content, a blurred window) still counts as inside.
	const onFocusOut = (event: FocusEvent) => {
		const next = event.relatedTarget as Node | null;

		if (next && !element.contains(next)) focusInside = false;
	};

	const listen = (on: boolean) => {
		const method = on ? 'addEventListener' : 'removeEventListener';
		const targets: [EventTarget | null | undefined, string, EventListener, boolean?][] = [
			[win, 'resize', reposition],
			[win, 'scroll', reposition, true],
			[win.visualViewport, 'resize', reposition],
			[win.visualViewport, 'scroll', reposition],
			[doc, 'keydown', onKey as EventListener, true],
			[doc, 'pointerdown', onPress as EventListener, true],
			[doc, 'pointerup', onRelease, true]
		];

		for (const [target, type, listener, capture] of targets) {
			target?.[method](type, listener, capture);
		}
	};

	const stop = () => {
		listen(false);
		observer?.disconnect();
		observer = undefined;
		delete element.dataset.ready;
	};

	const returnFocus = () => {
		const active = doc.activeElement;

		if (
			focusInside &&
			!pressedOutside &&
			(!active || active === doc.body || element.contains(active))
		) {
			options.anchor?.focus();
		}

		focusInside = false;
	};

	const onBeforeToggle = (event: ToggleEvent) => {
		if (event.newState !== 'closed') return;

		stop();
		returnFocus();

		if (hiding) return;

		const source = escape ? 'escape' : 'outside';
		const report = () => {
			if (!destroyed && options.open !== false) options.onDismiss?.(source);
		};

		// A press on the anchor light-dismisses before its click runs. Let that click close the
		// layer (a toggle), and report the dismissal only if it did not.
		if (pressedAnchor) setTimeout(() => isOpen() || report());
		else report();
	};

	const show = () => {
		if (!options.anchor || !element.isConnected || isOpen()) return;

		element.showPopover();
		escape = pressedOutside = pressedAnchor = false;
		listen(true);
		observer = new ResizeObserver(reposition);
		observer.observe(options.anchor);
		observer.observe(element);
		reposition();
	};

	const hide = () => {
		if (!isOpen()) return;

		hiding = true;
		element.hidePopover();
		hiding = false;
	};

	element.addEventListener('beforetoggle', onBeforeToggle);
	element.addEventListener('focusin', onFocusIn);
	element.addEventListener('focusout', onFocusOut);

	return {
		update(next) {
			if (destroyed) return;

			const mode = next.mode ?? 'auto';

			options = next;

			if (element.popover !== mode) {
				// Changing the attribute hides an open layer without events; show it again below.
				stop();
				element.popover = mode;
			}

			element.style.setProperty('--_floating-max-width', length(next.maxWidth));
			element.style.setProperty('--_floating-max-height', length(next.maxHeight));
			element.toggleAttribute('data-scroll', next.maxHeight !== undefined);

			if (next.open === false || !next.anchor) hide();
			else if (isOpen()) reposition();
			else show();
		},
		reposition,
		destroy() {
			if (destroyed) return;

			hide();
			destroyed = true;
			// A removed element closed without events: clean up and return focus here.
			stop();
			returnFocus();
			element.removeEventListener('beforetoggle', onBeforeToggle);
			element.removeEventListener('focusin', onFocusIn);
			element.removeEventListener('focusout', onFocusOut);
		}
	};
}
