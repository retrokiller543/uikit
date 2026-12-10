import type { ComboboxCore, ComboboxSelection } from './core.svelte.js';
import type {
	ComboboxChange,
	ComboboxChangeSource,
	ComboboxClear,
	ComboboxCustomChange,
	ComboboxCustomSource,
	ComboboxOption
} from './types.js';

/** What a {@link SingleSelection} reads from and does to its combobox. Read lazily. */
export type SingleHost<Option extends ComboboxOption> = {
	core: ComboboxCore<Option>;
	options: () => readonly Option[];
	value: () => string | undefined;
	setValue: (value: string | undefined) => void;
	/** Whether the typed text is the value (`allowCustomValue`). */
	custom: () => boolean;
	/** Drops what the user typed, so an editable field shows the value again. */
	revert: () => void;
	onvaluechange: () => ((change: ComboboxChange) => void) | undefined;
	oncustomchange: () => ((change: ComboboxCustomChange) => void) | undefined;
	onclear: () => ((clear: ComboboxClear) => void) | undefined;
};

/**
 * One selected value: choosing an option selects it and closes the listbox, and with
 * `allowCustomValue` the typed text can be the value. Internal.
 */
export class SingleSelection<Option extends ComboboxOption> implements ComboboxSelection<Option> {
	readonly #host: SingleHost<Option>;
	/** The selected option, if the value is one. */
	readonly selected: Option | undefined = $derived.by(() =>
		this.#host.options().find((entry) => entry.value === this.#host.value())
	);
	readonly committedText: string = $derived.by(
		() => this.selected?.label ?? (this.#host.custom() ? (this.#host.value() ?? '') : '')
	);

	get display(): string | undefined {
		return this.selected?.label;
	}

	constructor(host: SingleHost<Option>) {
		this.#host = host;
	}

	isSelected(value: string): boolean {
		return value === this.#host.value();
	}

	pick(option: Option, source: ComboboxChangeSource): void {
		if (option.disabled) return;
		this.#host.core.close();
		this.#host.revert();
		this.#change(option.value, option, source);
	}

	pickActive(): void {
		const active = this.#host.core.listbox.active;

		if (active) this.pick(active, 'keyboard');
		else this.#host.core.close();
	}

	leave(): void {
		this.pickActive();
	}

	clear(): void {
		const host = this.#host;
		const previousValue = host.value();
		const previousOption = this.selected;

		this.#change(undefined, undefined, 'clear');
		// With `allowCustomValue` the clear is already reported to `oncustomchange`.
		if (previousValue !== undefined && !host.custom())
			host.onclear()?.({ previousValue, previousOption, source: 'escape' });
	}

	commitText(text: string | undefined, option?: Option): void {
		this.#change(text, option, 'custom');
	}

	#change(
		next: string | undefined,
		option: Option | undefined,
		source: ComboboxCustomSource
	): void {
		const host = this.#host;
		const previousValue = host.value();
		if (next === previousValue) return;

		host.setValue(next);
		// An Enter that submits the form reads the input before the next render.
		if (host.core.carrier) host.core.carrier.value = next ?? '';
		if (host.custom()) host.oncustomchange()?.({ value: next, previousValue, option, source });
		// A select-only or strict combobox only reports the options the user chose.
		else if (option)
			host.onvaluechange()?.({
				value: option.value,
				previousValue,
				option,
				source: source as ComboboxChangeSource
			});
		host.core.notifyForm();
	}
}
