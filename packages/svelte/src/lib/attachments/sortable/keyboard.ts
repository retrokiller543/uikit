import type { SortableOrientation } from './types.js';

/** What a key does to a keyboard sort: pick up, drop, cancel, or step one slot back or forward. */
export type KeyAction = 'pick' | 'drop' | 'cancel' | -1 | 1;

/**
 * Maps a key to its sort action. Space and Enter pick up when nothing is picked and drop the item
 * that is; Escape cancels any pickup; the orientation's arrow keys step the picked item.
 */
export function keyAction(
	key: string,
	orientation: SortableOrientation,
	picking: boolean,
	own: boolean
): KeyAction | undefined {
	const vertical = orientation === 'vertical';

	if (key === ' ' || key === 'Enter') {
		if (!picking) return 'pick';
		return own ? 'drop' : undefined;
	}
	if (key === 'Escape') return picking ? 'cancel' : undefined;
	if (!picking || !own) return undefined;
	if (key === (vertical ? 'ArrowUp' : 'ArrowLeft')) return -1;
	if (key === (vertical ? 'ArrowDown' : 'ArrowRight')) return 1;

	return undefined;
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
