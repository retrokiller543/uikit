import { flushSync, mount, unmount } from 'svelte';
import FloatingLayer from './FloatingLayer.svelte';
import { computeFloatingPosition } from '@tosic/uikit-core/floating';
import './floating.css';
import type { FloatingLayerController, FloatingLayerOptions } from './types.js';

const DEFAULT_OFFSET = 8;
const DEFAULT_VIEWPORT_PADDING = 8;
const DEFAULT_MAX_WIDTH = '20rem';

let floatingLayerId = 0;

function resolveTarget(anchor: HTMLElement): HTMLElement {
	const dialog = anchor.closest<HTMLDialogElement>('dialog[open]');

	return dialog ?? anchor.ownerDocument.body;
}

/**
 * Creates an imperative, anchored floating layer for tooltips, popovers, menus and listboxes. The
 * layer is mounted into `document.body` (or the anchor's enclosing open `<dialog>`) on `show()`,
 * positioned with flip and viewport clamping, and re-positioned on window and visual viewport
 * resize and scroll and when the anchor or layer resizes. It sets `data-placement` to the
 * placement actually used and `data-ready` once first positioned. Owners wire `show`/`hide` to
 * their own triggers and must call `destroy()` on cleanup.
 *
 * @example
 * ```ts
 * const layer = createFloatingLayer({ anchor: button, content: menuSnippet, role: 'menu', placement: 'bottom' });
 * button.addEventListener('click', () => (layer.open ? layer.hide() : layer.show()));
 * // later: layer.destroy();
 * ```
 */
export function createFloatingLayer(options: FloatingLayerOptions): FloatingLayerController {
	const id = options.id ?? `ui-floating-layer-${++floatingLayerId}`;
	const placement = options.placement ?? 'top';
	const offset = Math.max(0, options.offset ?? DEFAULT_OFFSET);
	const viewportPadding = Math.max(0, options.viewportPadding ?? DEFAULT_VIEWPORT_PADDING);
	const maxWidth =
		typeof options.maxWidth === 'number'
			? `${options.maxWidth}px`
			: (options.maxWidth ?? DEFAULT_MAX_WIDTH);
	const maxHeight =
		typeof options.maxHeight === 'number' ? `${options.maxHeight}px` : options.maxHeight;

	let component: Record<string, unknown> | undefined;
	let layerElement: HTMLElement | undefined;
	let resizeObserver: ResizeObserver | undefined;
	let destroyed = false;

	const reposition = () => {
		if (!layerElement || destroyed) return;

		layerElement.style.minWidth = options.matchAnchorWidth
			? `${Math.round(options.anchor.getBoundingClientRect().width)}px`
			: '';

		const visualViewport = window.visualViewport;
		const viewport = new DOMRect(
			visualViewport?.offsetLeft ?? 0,
			visualViewport?.offsetTop ?? 0,
			visualViewport?.width ?? window.innerWidth,
			visualViewport?.height ?? window.innerHeight
		);

		// Set before measuring: the width limit decides the size being placed.
		layerElement.style.setProperty(
			'--_floating-available-width',
			`${Math.max(0, viewport.width - viewportPadding * 2)}px`
		);

		const position = computeFloatingPosition(
			options.anchor.getBoundingClientRect(),
			layerElement.getBoundingClientRect(),
			placement,
			offset,
			viewportPadding,
			viewport
		);
		const arrow = layerElement.querySelector<HTMLElement>('[data-ui-floating-arrow]');
		const content = layerElement.querySelector<HTMLElement>('[data-ui-floating-content]');

		if (content && maxHeight) {
			content.style.setProperty(
				'--_floating-available-height',
				`${Math.max(0, viewport.height - viewportPadding * 2)}px`
			);
		}

		layerElement.dataset.placement = position.placement;
		layerElement.style.left = `${Math.round(position.x)}px`;
		layerElement.style.top = `${Math.round(position.y)}px`;

		if (arrow) {
			arrow.style.left = position.arrowX === undefined ? '' : `${Math.round(position.arrowX)}px`;
			arrow.style.top = position.arrowY === undefined ? '' : `${Math.round(position.arrowY)}px`;
		}

		layerElement.dataset.ready = '';
	};

	const stopPositioning = () => {
		window.removeEventListener('resize', reposition);
		window.removeEventListener('scroll', reposition, true);
		window.visualViewport?.removeEventListener('resize', reposition);
		window.visualViewport?.removeEventListener('scroll', reposition);
		resizeObserver?.disconnect();
		resizeObserver = undefined;
	};

	const hide = () => {
		stopPositioning();

		if (component) {
			void unmount(component);
			component = undefined;
			layerElement = undefined;
		}
	};

	const show = () => {
		if (component || destroyed) return;

		component = mount(FloatingLayer, {
			target: resolveTarget(options.anchor),
			context: options.context,
			props: {
				id,
				content: options.content,
				role: options.role,
				ariaLabel: options.ariaLabel,
				ariaLabelledby: options.ariaLabelledby,
				ariaMultiselectable: options.ariaMultiselectable,
				kind: options.kind ?? 'custom',
				interactive: options.interactive ?? false,
				maxWidth,
				maxHeight,
				onPointerEnter: options.onPointerEnter,
				onPointerLeave: options.onPointerLeave,
				onKeyDown: options.onKeyDown
			}
		});
		flushSync();
		layerElement = options.anchor.ownerDocument.getElementById(id) ?? undefined;

		if (!layerElement) {
			hide();
			return;
		}

		resizeObserver = new ResizeObserver(reposition);
		resizeObserver.observe(options.anchor);
		resizeObserver.observe(layerElement);
		window.addEventListener('resize', reposition);
		window.addEventListener('scroll', reposition, true);
		window.visualViewport?.addEventListener('resize', reposition);
		window.visualViewport?.addEventListener('scroll', reposition);
		reposition();
	};

	return {
		get element() {
			return layerElement;
		},
		get open() {
			return component !== undefined;
		},
		show,
		hide,
		reposition,
		destroy() {
			destroyed = true;
			hide();
		}
	};
}
