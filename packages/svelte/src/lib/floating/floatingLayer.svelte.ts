import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { createFloatingLayer } from './createFloatingLayer.js';
import type { FloatingLayerOptions } from './types.js';

/**
 * Attaches an anchored floating layer to an element the component renders in its own template,
 * right after its trigger: the native popover that tooltips, popovers, menus and listboxes are
 * built on. Pass a function returning the options; the layer shows and hides with `open`, and
 * placement, offset and size options update in place while it is open. See
 * {@link createFloatingLayer} for positioning, dismissal and focus return.
 *
 * The element carries the layer's markup: `data-ui-floating-layer` (required: the structural CSS
 * that undoes the browser's popover centring keys on it), a `popover` attribute matching `mode` so
 * server-rendered markup stays hidden until it opens, a `data-kind` for themes, its role and ARIA,
 * and optional `data-ui-floating-content` and `data-ui-floating-arrow` children. Rendering it in
 * place keeps the tab order next to the trigger and keeps an enclosing `'auto'` layer open while
 * this one is open. From then on the attachment keeps `popover` in step with `mode` and owns the
 * inline `left`, `top` and `min-width`.
 *
 * @example
 * ```svelte
 * <button bind:this={trigger} onclick={() => (open = !open)}>Account</button>
 * <div
 * 	role="dialog"
 * 	popover="auto"
 * 	data-ui-floating-layer
 * 	data-kind="popover"
 * 	{@attach floatingLayer(() => ({
 * 		anchor: trigger,
 * 		open,
 * 		placement: 'bottom',
 * 		onDismiss: () => (open = false)
 * 	}))}
 * >
 * 	<div data-ui-floating-content>Balance: $1,240</div>
 * </div>
 * ```
 */
export function floatingLayer(options: () => FloatingLayerOptions): Attachment<HTMLElement> {
	return (element) => {
		const layer = createFloatingLayer(element);

		$effect(() => {
			const next = options();

			// Closing can run other components' handlers; none of their state belongs to this effect.
			untrack(() => layer.update(next));
		});

		return layer.destroy;
	};
}
