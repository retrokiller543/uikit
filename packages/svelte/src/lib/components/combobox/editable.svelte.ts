import { matchesQuery, type ListboxModel } from './listbox.svelte.js';
import type { ComboboxCustomSource, ComboboxOption } from './types.js';

/** What an {@link EditableText} reads from and does to its combobox. Every member is read lazily. */
export type EditableHost<Option extends ComboboxOption> = {
	listbox: ListboxModel<Option>;
	/** The text of the selected value, which the field shows while the user is not typing. */
	committedText: () => string;
	/** The consumer's `filter`, if any. */
	filter: () => ((option: Option, query: string) => boolean) | undefined;
	/** Whether the typed text is the value. */
	custom: () => boolean;
	disabled: () => boolean;
	/** Whether the listbox is shown. */
	expanded: () => boolean;
	/** The consumer's own handlers, which run first. */
	handlers: () => Partial<Record<'onclick' | 'oninput' | 'onkeydown' | 'onblur', unknown>>;
	setOpen: (open: boolean) => void;
	/** Opens the listbox after `place` ran. */
	show: (place: () => void) => void;
	commit: (option: Option, source: 'keyboard') => void;
	change: (
		next: string | undefined,
		option: Option | undefined,
		source: ComboboxCustomSource
	) => void;
	reveal: () => void;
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

	constructor(host: EditableHost<Option>) {
		this.#host = host;
	}

	/** What the field shows. */
	get text(): string {
		return this.editing ? this.query : this.#host.committedText();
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
	}

	/** Commits the typed text as the value, or clears the value when the field is empty. */
	commit(): void {
		const text = this.query;

		this.#host.setOpen(false);
		this.editing = false;
		if (text !== this.#host.committedText())
			this.#host.change(text || undefined, undefined, 'custom');
	}

	input(event: Event & { currentTarget: HTMLInputElement }): void {
		const host = this.#host;

		this.#call('oninput', event);
		this.query = event.currentTarget.value;
		this.editing = true;
		host.show(() => {
			host.listbox.deactivate();
			// The first match is active so Enter takes it; custom text stays Enter's to commit.
			if (!host.custom()) host.listbox.first();
		});
	}

	click(event: MouseEvent): void {
		this.#call('onclick', event);
		if (!event.defaultPrevented && !this.#host.disabled() && !this.#host.expanded())
			this.#host.show(() => {});
	}

	keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
		this.#call('onkeydown', event);
		if (event.defaultPrevented || this.#host.disabled()) return;

		const host = this.#host;
		const { key, altKey } = event;
		const expanded = host.expanded();
		const active = host.listbox.active;

		if (key === 'ArrowDown' || key === 'ArrowUp') {
			if (expanded) host.listbox.move(key === 'ArrowDown' ? 1 : -1);
			else host.show(altKey ? () => {} : () => host.listbox.selectedOrFirst());
		} else if (key === 'Enter') {
			// Closed, Enter belongs to the form, which a custom value must reach first.
			if (!expanded) return host.custom() ? this.commit() : undefined;
			if (active) host.commit(active, 'keyboard');
			else if (host.custom()) this.commit();
			else host.setOpen(false);
		} else if (key === 'Escape') {
			if (expanded) host.setOpen(false);
			else if (!event.currentTarget.value) return;
			else {
				this.query = '';
				this.editing = false;
				host.change(undefined, undefined, 'clear');
			}
		} else return;
		event.preventDefault();
		host.reveal();
	}

	/** Leaving the field settles the text: a custom value commits, anything else reverts. */
	blur(event: FocusEvent): void {
		this.#call('onblur', event);
		if (this.#host.custom() && this.editing) this.commit();
		else {
			this.#host.setOpen(false);
			this.editing = false;
		}
	}

	// The consumer's handlers are typed for the element they were given to.
	#call(name: 'onclick' | 'oninput' | 'onkeydown' | 'onblur', event: Event): void {
		(this.#host.handlers()[name] as ((event: Event) => void) | undefined)?.(event);
	}
}
