import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring, SelectableItemState } from '../../authoring.js';

/** One option of a {@link Combobox}. */
export type ComboboxOption<Value extends string = string, Data = unknown> = {
	/** Stable, non-empty, unique identity; it is what the combobox's `value` holds and submits. */
	value: Value;
	/** Text of the option, shown in the trigger once selected and matched by typeahead. */
	label: string;
	/**
	 * Keeps the option visible but stops it from being activated or selected.
	 * @default false
	 */
	disabled?: boolean;
	/** Extra words typeahead matches, such as a currency code. */
	keywords?: readonly string[];
	/** Consumer data, kept for the `option` snippet and `onvaluechange`. */
	data?: Data;
};

/** What a {@link Combobox}'s `option` snippet receives about the option it renders. */
export type ComboboxOptionState = SelectableItemState;

/** The interaction that changed a {@link Combobox}. */
export type ComboboxChangeSource = 'pointer' | 'keyboard';

/** The change of a single-value {@link Combobox}, after the user chose a different option. */
export interface ComboboxChange<Value extends string = string, Data = unknown> {
	/** The selected value after the change. */
	readonly value: Value;
	/** The selected value before the change. */
	readonly previousValue: Value | undefined;
	/** The option that was chosen. */
	readonly option: ComboboxOption<Value, Data>;
	/** The interaction that chose it. */
	readonly source: ComboboxChangeSource;
}

/** Native `<button>` attributes of the select-only trigger, minus those the combobox owns. */
type ComboboxTriggerAttributes = Omit<
	HTMLButtonAttributes,
	| 'children'
	| 'type'
	| 'role'
	| 'value'
	| 'name'
	| 'form'
	| 'disabled'
	| 'aria-expanded'
	| 'aria-controls'
	| 'aria-activedescendant'
	| 'aria-haspopup'
	| 'aria-required'
>;

/** The data a {@link Combobox} renders, and how its options can be customized. */
type ComboboxSource<Value extends string, Data> = DataDrivenAuthoring<
	{
		/** The options, in order. Their `value`s must be non-empty and unique. */
		options: readonly ComboboxOption<Value, Data>[];
	},
	{
		/**
		 * Renders an option's content in place of its `label`. It renders inside the `role="option"`
		 * element, so it must not contain interactive content.
		 */
		option?: Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxOptionState]>;
	}
>;

/** Props every {@link Combobox} takes, whatever its mode. */
type ComboboxBaseProps<Value extends string, Data> = ComboboxSource<Value, Data> & {
	/**
	 * Bindable: whether the listbox is shown. Ignored while `disabled`.
	 * @default false
	 */
	open?: boolean;
	/** Text shown while no option is selected. */
	placeholder?: string;
	/** Name the selected value is submitted under. Without it, nothing is submitted. */
	name?: string;
	/** Id of a `<form>` the combobox belongs to, when it is outside it. */
	form?: string;
	/**
	 * Requires a selection before the form submits.
	 * @default false
	 */
	required?: boolean;
	/**
	 * Disables the combobox; its value is not submitted.
	 * @default false
	 */
	disabled?: boolean;
};

/** A single selection held in a bindable `value`. */
export type ComboboxControlledValue<Value> = {
	/** Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`. */
	value?: Value;
	/** Not available with `value`; use one or the other. */
	defaultValue?: never;
};

/** A single selection the combobox keeps itself, starting from `defaultValue`. */
export type ComboboxDefaultValue<Value> = {
	/** Not available with `defaultValue`; use one or the other. */
	value?: never;
	/** Initially selected value, restored by a native form reset. */
	defaultValue?: Value;
};

/**
 * Select-only {@link Combobox} props: a `<button role="combobox">` that opens a listbox of the
 * options and selects one value.
 */
export type ComboboxSelectOnlyProps<
	Value extends string = string,
	Data = unknown
> = ComboboxTriggerAttributes &
	ComboboxBaseProps<Value, Data> &
	(ComboboxControlledValue<NoInfer<Value>> | ComboboxDefaultValue<NoInfer<Value>>) & {
		/** Called after the user chose a different option. Not called by a form reset or a parent's `value`. */
		onvaluechange?: (change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void;
	};

/** Props of {@link Combobox}. Select-only single selection; `value` or `defaultValue`, never both. */
export type ComboboxProps<Value extends string = string, Data = unknown> = ComboboxSelectOnlyProps<
	Value,
	Data
>;
