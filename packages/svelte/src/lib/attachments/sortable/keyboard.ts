import type { SortableOrientation } from './types.js';

/** What a key does to a keyboard sort: pick up, drop, cancel, or step one slot back or forward. */
export type KeyAction = 'pick' | 'drop' | 'cancel' | -1 | 1;

/**
 * Maps a key to its sort action. Space and Enter pick up when nothing is picked and drop the item
 * that is; Escape cancels any pickup; the orientation's arrow keys step the picked item. In a
 * horizontal list under right-to-left writing (`rtl`), ArrowRight steps back and ArrowLeft forward,
 * matching the reversed visual order; vertical lists ignore `rtl`.
 */
export function keyAction(
	key: string,
	orientation: SortableOrientation,
	picking: boolean,
	own: boolean,
	rtl = false
): KeyAction | undefined {
	const vertical = orientation === 'vertical';

	if (key === ' ' || key === 'Enter') {
		if (!picking) return 'pick';
		return own ? 'drop' : undefined;
	}

	if (key === 'Escape') return picking ? 'cancel' : undefined;
	if (!picking || !own) return undefined;

	const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
	const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';

	if (key === back) return -1;
	if (key === forward) return 1;

	return undefined;
}

/** Whether `element` is laid out right-to-left; read at call time so a live `dir` change counts. */
export function rtl(element: Element): boolean {
	return getComputedStyle(element).direction === 'rtl';
}

/**
 * Sets an attribute for as long as the sortable needs it. The returned cleanup puts the element's
 * own value back, unless the app has changed the attribute since.
 */
function lendAttribute(element: HTMLElement, name: string, value: string): () => void {
	const original = element.getAttribute(name);

	element.setAttribute(name, value);

	return () => {
		if (element.getAttribute(name) !== value) return;
		if (original === null) element.removeAttribute(name);
		else element.setAttribute(name, original);
	};
}

/**
 * Makes `element` focusable as a keyboard drag source; a handle also becomes a button, labelled
 * "Move …" unless it has a label of its own. Returns a cleanup that takes back only what was set.
 */
export function prepareKeyboardSource(
	element: HTMLElement,
	handle: boolean,
	label: string
): () => void {
	const customHandle = handle && !(element instanceof HTMLButtonElement);
	const restores: (() => void)[] = [];

	if (customHandle) restores.push(lendAttribute(element, 'role', 'button'));
	if (customHandle || (!handle && element.tabIndex < 0)) {
		restores.push(lendAttribute(element, 'tabindex', '0'));
	}

	if (handle && !element.hasAttribute('aria-label')) {
		restores.push(lendAttribute(element, 'aria-label', `Move ${label}`));
	}

	return () => {
		for (const restore of restores) restore();
	};
}
