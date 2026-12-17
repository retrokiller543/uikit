// Shared by the CommandPalette tests; excluded from the package.
import { flushSync } from 'svelte';
import type { CommandPaletteItem } from '../components/command-palette/types.js';

/** Five commands: two without a group (one disabled), two under "Go to" and one under "View". */
export const commands: CommandPaletteItem[] = [
	{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
	{ id: 'export', label: 'Export report', disabled: true },
	{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
	{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
	{ id: 'theme', label: 'Switch theme', group: 'View' }
];

/** Dispatches a keydown on `element` and applies the state change it caused. */
export function key(element: Element, name: string, init: KeyboardEventInit = {}): void {
	element.dispatchEvent(
		new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init })
	);
	flushSync();
}

/** The accessible names of the options in the document, in order. */
export function optionNames(): string[] {
	return [...document.querySelectorAll('[role="option"]')].map(
		(option) => option.querySelector('[data-ui-command-palette-label]')?.textContent ?? ''
	);
}

/** The text of the option the search field points at, or undefined. */
export function activeName(): string | undefined {
	const id = document.querySelector('[role="combobox"]')?.getAttribute('aria-activedescendant');

	return id
		? (document.getElementById(id)?.querySelector('[data-ui-command-palette-label]')?.textContent ??
				undefined)
		: undefined;
}
