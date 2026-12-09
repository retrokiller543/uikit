import { createRawSnippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { createFloatingLayer, type FloatingLayerController } from '../../floating/index.js';
import type { TooltipConfig, TooltipContent, TooltipOptions } from './types.js';

const DEFAULT_OPEN_DELAY = 400;
const DEFAULT_CLOSE_DELAY = 80;

let tooltipId = 0;

function addDescription(element: HTMLElement, id: string): void {
	const ids = new Set(
		(element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
	);
	ids.add(id);
	element.setAttribute('aria-describedby', [...ids].join(' '));
}

function removeDescription(element: HTMLElement, id: string): void {
	const ids = (element.getAttribute('aria-describedby') ?? '')
		.split(/\s+/)
		.filter((value) => value && value !== id);

	if (ids.length > 0) {
		element.setAttribute('aria-describedby', ids.join(' '));
	} else {
		element.removeAttribute('aria-describedby');
	}
}

function resolveOptions(
	contentOrOptions: TooltipContent | TooltipOptions,
	config: TooltipConfig
): TooltipOptions {
	return typeof contentOrOptions === 'string' || typeof contentOrOptions === 'function'
		? { ...config, content: contentOrOptions }
		: contentOrOptions;
}

function asSnippet(content: TooltipContent) {
	return typeof content === 'string'
		? createRawSnippet(() => ({
				render: () =>
					`<span>${content.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</span>`
			}))
		: content;
}

/**
 * Attaches a tooltip to an element. It opens after `openDelay` when the element is hovered or
 * receives focus (including a focused descendant), and closes after `closeDelay` once the
 * pointer and focus have left both the trigger and the tooltip, so the pointer can move onto it.
 * Escape closes it until the next hover or focus change. While shown, the tooltip is mounted
 * outside the trigger with `role="tooltip"` and referenced from the trigger's `aria-describedby`
 * (existing ids are kept). Options are read once when the attachment runs, and an empty string
 * or `disabled: true` attaches nothing; recreate the attachment to change them. Detaching
 * removes the tooltip and listeners.
 *
 * Pass the content directly with an optional config, or one options object.
 *
 * @example
 * ```svelte
 * <button {@attach tooltip('Save changes', { placement: 'bottom' })}>Save</button>
 * <button {@attach tooltip({ content: richSnippet, openDelay: 0 })}>Help</button>
 * ```
 */
export function tooltip(content: TooltipContent, config?: TooltipConfig): Attachment<HTMLElement>;
/** Attaches a tooltip configured entirely by one options object. See the string-or-snippet overload for behaviour. */
export function tooltip(options: TooltipOptions): Attachment<HTMLElement>;
export function tooltip(
	contentOrOptions: TooltipContent | TooltipOptions,
	config: TooltipConfig = {}
): Attachment<HTMLElement> {
	const options = resolveOptions(contentOrOptions, config);

	return (element) => {
		if (
			options.disabled ||
			(typeof options.content === 'string' && options.content.trim() === '')
		) {
			return;
		}

		const id = `ui-tooltip-${++tooltipId}`;
		const openDelay = Math.max(0, options.openDelay ?? DEFAULT_OPEN_DELAY);
		const closeDelay = Math.max(0, options.closeDelay ?? DEFAULT_CLOSE_DELAY);

		let openTimer: ReturnType<typeof setTimeout> | undefined;
		let closeTimer: ReturnType<typeof setTimeout> | undefined;
		let layer: FloatingLayerController | undefined;
		let triggerHovered = false;
		let layerHovered = false;
		let focused = false;
		let dismissed = false;

		const clearOpenTimer = () => {
			if (openTimer === undefined) return;

			clearTimeout(openTimer);
			openTimer = undefined;
		};

		const clearCloseTimer = () => {
			if (closeTimer === undefined) return;

			clearTimeout(closeTimer);
			closeTimer = undefined;
		};

		const hide = () => {
			clearOpenTimer();
			clearCloseTimer();
			removeDescription(element, id);
			// A hidden layer gets no pointerleave, so its hover can't outlive it.
			layerHovered = false;
			layer?.hide();
		};

		const scheduleHide = () => {
			// Still hovered or focused: keep a pending open and stay open.
			if (triggerHovered || layerHovered || focused) return;

			clearOpenTimer();

			if (!layer?.open || closeTimer !== undefined) return;

			closeTimer = setTimeout(() => {
				closeTimer = undefined;
				hide();
			}, closeDelay);
		};

		const show = () => {
			clearOpenTimer();
			clearCloseTimer();

			if (dismissed) return;

			if (!layer) {
				layer = createFloatingLayer({
					anchor: element,
					content: asSnippet(options.content),
					id,
					role: 'tooltip',
					kind: 'tooltip',
					placement: options.placement,
					offset: options.offset,
					viewportPadding: options.viewportPadding,
					maxWidth: options.maxWidth,
					interactive: true,
					onPointerEnter: () => {
						layerHovered = true;
						clearCloseTimer();
					},
					onPointerLeave: () => {
						layerHovered = false;
						scheduleHide();
					}
				});
			}

			layer.show();
			addDescription(element, id);
		};

		const scheduleShow = () => {
			clearCloseTimer();

			if (layer?.open || dismissed || openTimer !== undefined) return;

			openTimer = setTimeout(() => {
				openTimer = undefined;
				show();
			}, openDelay);
		};

		const handleMouseEnter = () => {
			triggerHovered = true;
			dismissed = false;
			scheduleShow();
		};

		const handleMouseLeave = () => {
			triggerHovered = false;
			dismissed = false;
			scheduleHide();
		};

		const handleFocusIn = () => {
			focused = true;
			dismissed = false;
			scheduleShow();
		};

		const handleFocusOut = (event: FocusEvent) => {
			if (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return;

			focused = false;
			dismissed = false;
			scheduleHide();
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || !layer?.open) return;

			dismissed = true;
			hide();
		};

		element.addEventListener('mouseenter', handleMouseEnter);
		element.addEventListener('mouseleave', handleMouseLeave);
		element.addEventListener('focusin', handleFocusIn);
		element.addEventListener('focusout', handleFocusOut);
		document.addEventListener('keydown', handleKeyDown);

		return () => {
			element.removeEventListener('mouseenter', handleMouseEnter);
			element.removeEventListener('mouseleave', handleMouseLeave);
			element.removeEventListener('focusin', handleFocusIn);
			element.removeEventListener('focusout', handleFocusOut);
			document.removeEventListener('keydown', handleKeyDown);
			clearOpenTimer();
			clearCloseTimer();
			removeDescription(element, id);
			layer?.destroy();
			layer = undefined;
		};
	};
}
