import type { CollectionKey } from '@tosic/uikit-core/collection';
import { tick } from 'svelte';
import type { CollectionSelection } from './types.js';

/** What the handlers need of a selection. */
type Target = Pick<CollectionSelection<never>, 'has' | 'pageState' | 'toggle' | 'togglePage'>;

/**
 * The write half of a checkbox's function binding, `bind:checked={() => selection.has(key), ignoreWrite}`.
 * It does nothing: the handlers propose the change to the selection, and the binding only reads it.
 */
export function ignoreWrite(): void {}

/** Handlers to spread on the checkbox of one row. */
export type RowSelectionHandlers = {
	/** Remembers whether Shift was held, which the change event does not say. */
	onclick: (event: MouseEvent) => void;
	/** Remembers that Shift was held with Space, which the click on release may no longer say. */
	onkeydown: (event: KeyboardEvent) => void;
	/** Forgets it when focus leaves before the key is released. */
	onblur: () => void;
	/** Proposes the checkbox's new state. */
	onchange: (event: Event) => void;
};

/**
 * Makes the checkbox show the selection again after the app has had its say. A controlled app that
 * rejects a proposal, or accepts it later, leaves the selection as it was, and the browser has
 * already flipped the input.
 */
async function show(
	input: HTMLInputElement,
	read: () => { checked: boolean; indeterminate?: boolean }
) {
	await tick();

	const { checked, indeterminate = false } = read();

	input.checked = checked;
	input.indeterminate = indeterminate;
}

/**
 * Handlers for the checkbox of one row: Shift+click and Shift+Space select the range from the
 * anchor to the row, a plain click or Space toggles the row. The native checkbox toggles once on
 * release, so a held key or an early release of Shift cannot toggle twice. The checkbox always
 * shows `has(key)` once the app has answered, also when its `onchange` throws; the error still
 * reaches the app. Bind the checkbox with a function binding,
 * `bind:checked={() => selection.has(key), ignoreWrite}`, so the checkbox follows the selection and not its
 * own last click.
 */
export function rowSelectionHandlers(selection: Target, key: CollectionKey): RowSelectionHandlers {
	let shift = false;
	let spaceWithShift = false;
	const resync = (input: HTMLInputElement) => show(input, () => ({ checked: selection.has(key) }));

	return {
		onkeydown(event) {
			if (event.key === ' ') {
				spaceWithShift = event.shiftKey || spaceWithShift;
			}
		},
		onblur() {
			spaceWithShift = false;
		},
		onclick(event) {
			shift = event.shiftKey || spaceWithShift;
			spaceWithShift = false;
		},
		onchange(event) {
			const input = event.currentTarget as HTMLInputElement;

			try {
				selection.toggle(key, input.checked, { range: shift });
			} finally {
				shift = false;
				void resync(input);
			}
		}
	};
}

/**
 * The `onchange` handler for the select-all checkbox: it selects or deselects the shown page, and
 * the checkbox shows the page's state once the app has answered.
 */
export function pageSelectionHandler(selection: Target): (event: Event) => void {
	return (event) => {
		const input = event.currentTarget as HTMLInputElement;

		try {
			selection.togglePage(input.checked);
		} finally {
			void show(input, () => ({
				checked: selection.pageState === 'all',
				indeterminate: selection.pageState === 'some'
			}));
		}
	};
}
