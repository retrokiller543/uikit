import type { ComboboxCore, ComboboxSelection } from './core.svelte.js';
import type { ComboboxChangeSource, ComboboxMultipleChange, ComboboxOption } from './types.js';

/** What a {@link MultipleSelection} reads from and does to its combobox. Read lazily. */
export type MultipleHost<Option extends ComboboxOption> = {
	core: ComboboxCore<Option>;
	options: () => readonly Option[];
	value: () => readonly string[] | undefined;
	setValue: (value: string[]) => void;
	removable: () => boolean;
	disabled: () => boolean;
	/** Drops what the user typed, so an editable field is empty for the next search. */
	revert: () => void;
	onvaluechange: () => ((change: ComboboxMultipleChange) => void) | undefined;
};

/**
 * Several selected values: choosing an option adds or removes it and keeps the listbox open, and
 * a removable value can also be removed outside it. Values are kept in the order they were
 * selected. Internal.
 */
export class MultipleSelection<Option extends ComboboxOption> implements ComboboxSelection<Option> {
	readonly #host: MultipleHost<Option>;
	readonly committedText = '';
	readonly multiple = true;
	/** The selected values, without duplicates. */
	readonly values: readonly string[] = $derived.by(() => [...new Set(this.#host.value())]);
	readonly #set: ReadonlySet<string> = $derived(new Set(this.values));
	/** The options of the selected values, in their order. A value with no option is left out. */
	readonly selected: readonly Option[] = $derived.by(() => {
		const byValue = new Map(this.#host.options().map((option) => [option.value, option]));

		return this.values.flatMap((value) => byValue.get(value) ?? []);
	});
	/** The selected labels, which a button announces as its value. */
	readonly display: string | undefined = $derived(
		this.selected.map((option) => option.label).join(', ') || undefined
	);

	constructor(host: MultipleHost<Option>) {
		this.#host = host;
	}

	isSelected(value: string): boolean {
		return this.#set.has(value);
	}

	/** Whether the value of `option` has a remove button and Backspace may remove it. */
	removable(option: Option): boolean {
		return this.#host.removable() && !this.#host.disabled() && !option.disabled;
	}

	pick(option: Option, source: ComboboxChangeSource): void {
		if (option.disabled) return;
		this.#host.revert();
		this.#host.core.listbox.activate(option.value);
		this.#toggle(option, !this.isSelected(option.value), source);
		this.#host.core.reveal();
	}

	pickActive(): void {
		const active = this.#host.core.listbox.active;

		if (active) this.pick(active, 'keyboard');
	}

	leave(): void {
		this.#host.core.close();
	}

	// Escape only empties the text field; the values stay.
	clear(): void {}

	// Every value is one of the options.
	commitText(): void {}

	/** Removes the value of `option`, unless it is not removable. */
	remove(option: Option, source: ComboboxChangeSource): void {
		if (this.removable(option) && this.isSelected(option.value))
			this.#toggle(option, false, source);
	}

	/** Removes the last value shown, as Backspace in an empty text field does. */
	removeLast(): boolean {
		const last = this.selected.at(-1);

		if (!last || !this.removable(last)) return false;
		this.#toggle(last, false, 'keyboard');

		return true;
	}

	#toggle(option: Option, add: boolean, source: ComboboxChangeSource): void {
		const previousValue = [...this.values];
		const value = add
			? [...previousValue, option.value]
			: previousValue.filter((entry) => entry !== option.value);

		this.#host.setValue(value);
		this.#host.onvaluechange()?.({
			value: [...value],
			previousValue,
			option,
			selected: add,
			source
		});
		this.#host.core.notifyForm();
	}
}
