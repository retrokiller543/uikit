import { computeFloatingPosition } from '@tosic/uikit-core/floating';
import './floating.css';
import type { FloatingLayerController, FloatingLayerOptions } from './types.js';

const px = (value: number) => `${Math.round(value)}px`;
const length = (value: number | string | undefined) =>
	typeof value === 'number' ? `${value}px` : (value ?? '');
// How long a press on the anchor that dismissed the layer waits for its click (touch sends it late).
const ANCHOR_CLICK_TIMEOUT = 500;

/**
 * Turns an element into an anchored floating layer on the native Popover API, and returns its
 * controller. Nothing is shown until `update` receives an anchor with `open` not `false`; the layer
 * then enters the top layer, is positioned against the anchor with flip and viewport clamping, and
 * follows window and visual viewport resize and scroll and size changes of the anchor and itself.
 * It gets `data-placement` for the placement used and `data-ready` once positioned; a direct
 * `[data-ui-floating-arrow]` child is moved to point at the anchor, and with `maxHeight` it gets
 * `data-scroll` and its direct `[data-ui-floating-content]` child scrolls.
 *
 * When the browser closes the layer `onDismiss` reports why (see {@link FloatingDismissSource}).
 * Whenever it closes with focus inside, focus returns to the anchor, unless an outside press closed
 * it; a press on the anchor itself leaves the closing to the anchor's own click handler, which for
 * touch arrives in a later task. The element is the caller's: render it in place, right after its
 * trigger, so `'auto'` layers opened inside it keep it open. Components use the
 * {@link floatingLayer} attachment; call this directly only for an element built imperatively, and
 * call `destroy()` on cleanup.
 *
 * Building your own layer:
 *
 * - The element must carry `data-ui-floating-layer`. The structural CSS keyed on it undoes the
 *   browser's popover centring (`inset`, `margin`); without it the computed position is wrong.
 * - The controller keeps the `popover` attribute in step with `mode` and owns the inline `left`,
 *   `top` and `min-width`; don't change them yourself.
 * - Write `popover="auto"` or `popover="manual"` (matching `mode`) in the server-rendered markup.
 *   Until the script runs, a closed popover is hidden by the browser; a layer without the attribute
 *   is hidden by the structural CSS.
 * - The browser's popover border, padding and background stay until a theme resets them. A theme
 *   that sets `display` on the layer must scope it to `:popover-open`, or put it on the content
 *   child, or the closed layer shows.
 * - A component that closes the layer on its own Escape handling must `preventDefault()` that
 *   keydown, or the browser also closes the next close watcher (an enclosing popover or dialog).
 * - Escape closes the topmost `'auto'` layer first. A layer opened without user activation (on
 *   hover, after an async step) joins the previous close watcher's group, so one Escape can close
 *   both.
 * - `data-kind` is the theme's hook for the layer's role: by convention `'tooltip'`, `'popover'`,
 *   `'menu'` or `'listbox'`.
 *
 * @example
 * ```ts
 * const panel = document.createElement('div');
 *
 * panel.popover = 'auto';
 * panel.dataset.uiFloatingLayer = '';
 * panel.dataset.kind = 'popover';
 * document.body.append(panel);
 *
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
	// Stops waiting for the anchor's click after a press on it dismissed the layer.
	let settleAnchorPress: (() => void) | undefined;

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
	const onCancel = () => (pressedOutside = pressedAnchor = false);
	const onRelease = () => setTimeout(onCancel);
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
			[doc, 'pointerup', onRelease, true],
			[doc, 'pointercancel', onCancel, true]
		];

		for (const [target, type, listener, capture] of targets) {
			target?.[method](type, listener, capture);
		}
	};

	const stop = () => {
		listen(false);
		observer?.disconnect();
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

	// A press on the anchor light-dismisses before its click runs. Let that click close the layer (a
	// toggle) and report the dismissal only if it did not. Touch dispatches the click in a later task,
	// so wait for it; a press that never becomes a click settles on the next press or a timeout.
	const awaitAnchorClick = (anchor: HTMLElement, report: () => void) => {
		const decide = () => isOpen() || report();
		const settle = () => {
			clearTimeout(timer);
			anchor.removeEventListener('click', onClick, true);
			doc.removeEventListener('pointerdown', onNextPress, true);
			settleAnchorPress = undefined;
		};
		// Capture runs before the anchor's handlers: decide once they and their updates ran.
		const onClick = () => {
			settle();
			setTimeout(decide);
		};
		const onNextPress = () => {
			settle();
			decide();
		};
		const timer = setTimeout(onNextPress, ANCHOR_CLICK_TIMEOUT);

		anchor.addEventListener('click', onClick, true);
		doc.addEventListener('pointerdown', onNextPress, true);
		settleAnchorPress = settle;
	};

	const onBeforeToggle = (event: ToggleEvent) => {
		if (event.newState !== 'closed') return;

		stop();

		// Changing `popover`, here or in the markup, closes the layer too; `update` shows it again.
		if (element.popover !== (options.mode ?? 'auto')) return;

		returnFocus();

		if (hiding) return;

		const source = escape ? 'escape' : 'outside';
		const report = () => {
			if (!destroyed && options.open !== false) options.onDismiss?.(source);
		};

		if (pressedAnchor && options.anchor) awaitAnchorClick(options.anchor, report);
		else report();
	};

	const show = () => {
		if (!options.anchor || !element.isConnected || isOpen()) return;

		settleAnchorPress?.();
		element.showPopover();
		escape = pressedOutside = pressedAnchor = false;
		listen(true);
		observer ??= new ResizeObserver(reposition);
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

			const previous = options.anchor;
			const mode = next.mode ?? 'auto';

			// Before `options` changes, so the close this causes reads as a mode change.
			if (element.popover !== mode) element.popover = mode;
			options = next;

			element.style.setProperty('--_floating-max-width', length(next.maxWidth));
			element.style.setProperty('--_floating-max-height', length(next.maxHeight));
			element.toggleAttribute('data-scroll', next.maxHeight !== undefined);

			if (next.open === false || !next.anchor) hide();
			else if (!isOpen()) show();
			else {
				if (previous !== next.anchor) {
					if (previous) observer?.unobserve(previous);
					observer?.observe(next.anchor);
				}
				reposition();
			}
		},
		reposition,
		destroy() {
			if (destroyed) return;

			hide();
			destroyed = true;
			settleAnchorPress?.();
			// A removed element closed without events: clean up and return focus here.
			stop();
			returnFocus();
			element.removeEventListener('beforetoggle', onBeforeToggle);
			element.removeEventListener('focusin', onFocusIn);
			element.removeEventListener('focusout', onFocusOut);
		}
	};
}
