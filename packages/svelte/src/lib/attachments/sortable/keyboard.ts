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

function restoreAttribute(element: HTMLElement, name: string, value: string | null): void {
	if (value === null) element.removeAttribute(name);
	else element.setAttribute(name, value);
}

/**
 * Makes `element` focusable as a keyboard drag source; a handle also becomes a button labelled
 * "Move …". Returns a cleanup that puts back the element's own role, tab index and label.
 */
export function prepareKeyboardSource(
	element: HTMLElement,
	handle: boolean,
	label: string
): () => void {
	const originalRole = element.getAttribute('role');
	const originalTabIndex = element.getAttribute('tabindex');
	const originalLabel = element.getAttribute('aria-label');

	if (handle && !(element instanceof HTMLButtonElement)) {
		element.setAttribute('role', 'button');
		element.tabIndex = 0;
	} else if (!handle && element.tabIndex < 0) {
		element.tabIndex = 0;
	}
	if (handle) element.setAttribute('aria-label', originalLabel ?? `Move ${label}`);

	return () => {
		restoreAttribute(element, 'role', originalRole);
		restoreAttribute(element, 'tabindex', originalTabIndex);
		restoreAttribute(element, 'aria-label', originalLabel);
	};
}
