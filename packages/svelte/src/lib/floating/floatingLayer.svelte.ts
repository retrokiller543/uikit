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
 * The element carries the layer's markup: `data-ui-floating-layer`, a `data-kind` for themes, its
 * role and ARIA, and optional `data-ui-floating-content` and `data-ui-floating-arrow` children.
 * Rendering it in place keeps the tab order next to the trigger and keeps an enclosing `'auto'`
 * layer open while this one is open.
 *
 * @example
 * ```svelte
 * <button bind:this={trigger} onclick={() => (open = !open)}>Account</button>
 * <div
 * 	role="dialog"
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
