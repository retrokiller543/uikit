import type { HTMLButtonAttributes } from 'svelte/elements';
import type { ComboboxCore, ComboboxSelection } from './core.svelte.js';
import type { ComboboxOption } from './types.js';

type ButtonEvent<E extends Event> = E & { currentTarget: EventTarget & HTMLButtonElement };

/** What a {@link SelectOnlyTrigger} reads from and does to its combobox. Read lazily. */
export type SelectOnlyHost<Option extends ComboboxOption> = {
	core: ComboboxCore<Option>;
	selection: ComboboxSelection<Option>;
	disabled: () => boolean;
	/** The consumer's own handlers, which run first. */
	handlers: () => Pick<HTMLButtonAttributes, 'onclick' | 'onkeydown' | 'onblur'>;
};

/**
 * The `<button role="combobox">` of a select-only combobox: focus stays on it, and it follows the
 * APG select-only combobox keyboard pattern with typeahead. Internal.
 */
export class SelectOnlyTrigger<Option extends ComboboxOption> {
	readonly #host: SelectOnlyHost<Option>;

	constructor(host: SelectOnlyHost<Option>) {
		this.#host = host;
	}

	click(event: ButtonEvent<MouseEvent>): void {
		const { core } = this.#host;

		this.#host.handlers().onclick?.(event);
		if (event.defaultPrevented || this.#host.disabled()) return;
		if (core.expanded) core.close();
		else {
			// Safari does not focus a clicked button.
			event.currentTarget.focus();
			core.show(() => core.listbox.selectedOrFirst());
		}
	}

	keydown(event: ButtonEvent<KeyboardEvent>): void {
		const { core, selection } = this.#host;
		const { listbox } = core;

		this.#host.handlers().onkeydown?.(event);
		if (event.defaultPrevented || this.#host.disabled()) return;

		const { key, altKey, ctrlKey, metaKey } = event;
		const printable = key.length === 1 && !altKey && !ctrlKey && !metaKey;

		if (!core.expanded) {
			if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key))
				core.show(() => listbox.selectedOrFirst());
			else if (key === 'Home') core.show(() => listbox.first());
			else if (key === 'End') core.show(() => listbox.last());
			else if (printable) {
				core.show(() => {
					listbox.selectedOrFirst();
					listbox.typeahead(key);
				});
			} else return;
			event.preventDefault();
			return;
		}

		if (key === 'Tab') return selection.leave();
		if (altKey && key === 'ArrowUp') selection.leave();
		else if (key === 'ArrowDown') listbox.move(1);
		else if (key === 'ArrowUp') listbox.move(-1);
		else if (key === 'PageDown') listbox.move(10);
		else if (key === 'PageUp') listbox.move(-10);
		else if (key === 'Home') listbox.first();
		else if (key === 'End') listbox.last();
		else if (key === 'Escape') core.close();
		else if (key === ' ' && listbox.searching) listbox.typeahead(key);
		else if (key === 'Enter' || key === ' ') selection.pickActive();
		else if (printable) listbox.typeahead(key);
		else return;
		event.preventDefault();
		core.reveal();
	}

	blur(event: ButtonEvent<FocusEvent>): void {
		this.#host.handlers().onblur?.(event);
		this.#host.core.close();
	}
}
