import { isComposing } from '../../utils/composing.js';
import type { ComboboxCore, ComboboxSelection } from './core.svelte.js';
import { matchesQuery } from './listbox.svelte.js';
import type { ComboboxOption } from './types.js';

type Handler = 'onclick' | 'oninput' | 'onkeydown' | 'onblur' | 'oncompositionend';

/** What an {@link EditableText} reads from and does to its combobox. Every member is read lazily. */
export type EditableHost<Option extends ComboboxOption> = {
	core: ComboboxCore<Option>;
	selection: ComboboxSelection<Option>;
	/** Every option, filtered or not. */
	options: () => readonly Option[];
	/** The consumer's `filter`, if any. */
	filter: () => ((option: Option, query: string) => boolean) | undefined;
	/** Whether the typed text is the value. */
	custom: () => boolean;
	disabled: () => boolean;
	/** The consumer's own handlers, which run first. */
	handlers: () => Partial<Record<Handler, unknown>>;
};

/**
 * The text field of an editable combobox: what the user typed, the filter it applies to the
 * listbox model, and the keyboard and blur rules of the APG editable combobox with list
 * autocomplete. Internal.
 */
export class EditableText<Option extends ComboboxOption> {
	readonly #host: EditableHost<Option>;
	/** What the user has typed since the field was last settled. */
	query = $state('');
	/** Whether the field shows `query` rather than the selected option's text. */
	editing = $state(false);
	/** Whether the user moved to an option with the arrow keys since typing. */
	#moved = false;

	constructor(host: EditableHost<Option>) {
		this.#host = host;
	}

	/** What the field shows. */
	get text(): string {
		return this.editing ? this.query : this.#host.selection.committedText;
	}

	/** The listbox filter: while typing, the consumer's or the default match. */
	filter(): ((option: Option) => boolean) | undefined {
		const { query } = this;
		const custom = this.#host.filter();

		return this.editing && query.trim()
			? (option) => (custom ? custom(option, query) : matchesQuery(option, query))
			: undefined;
	}

	/** Drops the typed text; the field shows the selected option again. */
	revert(): void {
		this.editing = false;
		this.#moved = false;
	}

	/** Commits the typed text as the value, or clears the value when the field is empty. */
	commit(): void {
		const editing = this.editing;
		const text = this.query;
		const exact = this.#exact(text);
		const { core, selection } = this.#host;

		core.close();
		this.revert();
		// Untouched, the field still shows the value, which `query` knows nothing about.
		if (!editing) return;
		if (exact) selection.commitText(exact.value, exact);
		else if (text !== selection.committedText) selection.commitText(text || undefined);
	}

	input(event: Event & { currentTarget: HTMLInputElement }): void {
		this.#call('oninput', event);
		// An input method's text is not final until it ends; `compositionend` filters by it.
		if (!(event as Event & { isComposing?: boolean }).isComposing)
			this.#type(event.currentTarget.value);
	}

	compositionend(event: CompositionEvent & { currentTarget: HTMLInputElement }): void {
		this.#call('oncompositionend', event);
		this.#type(event.currentTarget.value);
	}

	#type(text: string): void {
		const { core } = this.#host;

		this.query = text;
		this.editing = true;
		this.#moved = false;
		core.show(() => {
			core.listbox.deactivate();
			// The first match is active so Enter takes it; custom text stays Enter's to commit.
			if (!this.#host.custom()) core.listbox.first();
		});
	}

	click(event: MouseEvent): void {
		const { core } = this.#host;

		this.#call('onclick', event);
		if (!event.defaultPrevented && !this.#host.disabled() && !core.expanded) core.show(() => {});
	}

	keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
		this.#call('onkeydown', event);
		if (event.defaultPrevented || this.#host.disabled()) return;
		if (isComposing(event)) return;

		const { core, selection, custom } = this.#host;
		const { key, altKey } = event;
		const { expanded, listbox } = core;
		const active = listbox.active;

		if (key === 'ArrowDown' || key === 'ArrowUp') {
			this.#moved ||= !altKey;
			if (expanded) listbox.move(key === 'ArrowDown' ? 1 : -1);
			else if (altKey) core.show(() => {});
			else if (key === 'ArrowDown') core.show(() => listbox.selectedOrFirst());
			else core.show(() => listbox.selectedOrLast());
		} else if (key === 'Tab') {
			// Leaving the field then settles the text in `blur`.
			if (expanded && this.#moved && active && !selection.multiple)
				selection.pick(active, 'keyboard');
			return;
		} else if (key === 'Enter') {
			// Closed, Enter belongs to the form, which a custom value must reach first.
			if (!expanded) return custom() ? this.commit() : undefined;
			if (active) selection.pick(active, 'keyboard');
			else if (custom()) this.commit();
			else core.close();
		} else if (key === 'Escape') {
			if (expanded || core.requested) core.close();
			else if (!event.currentTarget.value) return;
			else {
				core.close();
				this.query = '';
				this.revert();
				selection.clear();
			}
		} else if (key === 'Backspace') {
			if (event.currentTarget.value || !selection.removeLast?.()) return;
		} else return;
		event.preventDefault();
		core.reveal();
	}

	/**
	 * Leaving the field settles the text: a custom value commits, an option whose label the text
	 * matches exactly is chosen (a single value only), and anything else reverts.
	 */
	blur(event: FocusEvent): void {
		this.#call('onblur', event);

		const exact =
			this.editing && !this.#host.selection.multiple ? this.#exact(this.query) : undefined;

		if (this.editing && this.#host.custom()) this.commit();
		else if (exact) this.#host.selection.pick(exact, 'keyboard');
		else {
			this.#host.core.close();
			this.revert();
		}
	}

	/** The enabled option whose label is `text`, ignoring case and surrounding spaces. */
	#exact(text: string): Option | undefined {
		const wanted = text.trim().toLocaleLowerCase();

		return wanted
			? this.#host
					.options()
					.find((option) => !option.disabled && option.label.trim().toLocaleLowerCase() === wanted)
			: undefined;
	}

	// The consumer's handlers are typed for the element they were given to.
	#call(name: Handler, event: Event): void {
		(this.#host.handlers()[name] as ((event: Event) => void) | undefined)?.(event);
	}
}
