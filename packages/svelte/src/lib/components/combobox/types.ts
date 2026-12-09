import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes, HTMLInputAttributes } from 'svelte/elements';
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
	/** Extra words typeahead and an editable combobox's filter match, such as a currency code. */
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

/** What a {@link Combobox} with `allowCustomValue` reports as the source of a change. */
export type ComboboxCustomSource = ComboboxChangeSource | 'custom' | 'clear';

/** The change of an editable {@link Combobox} with `allowCustomValue`, whose value is any text. */
export interface ComboboxCustomChange<Value extends string = string, Data = unknown> {
	/** The value after the change, `undefined` when it was cleared. */
	readonly value: string | undefined;
	/** The value before the change. */
	readonly previousValue: string | undefined;
	/**
	 * The option that was chosen, or whose label the typed text matched exactly; `undefined` when the
	 * value was typed or cleared.
	 */
	readonly option: ComboboxOption<Value, Data> | undefined;
	/** The interaction: a chosen option, the typed text (`'custom'`) or Escape (`'clear'`). */
	readonly source: ComboboxCustomSource;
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

/** Native `<input>` attributes of the editable text field, minus those the combobox owns. */
type ComboboxInputAttributes = Omit<
	HTMLInputAttributes,
	| 'children'
	| 'type'
	| 'role'
	| 'value'
	| 'defaultValue'
	| 'name'
	| 'form'
	| 'disabled'
	| 'required'
	| 'autocomplete'
	| 'list'
	| 'aria-expanded'
	| 'aria-controls'
	| 'aria-activedescendant'
	| 'aria-autocomplete'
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
	 * Bindable: whether the listbox is requested open. It is shown only while this is `true` and
	 * there are options to show, so a filter that matches nothing keeps it hidden. Ignored while
	 * `disabled`.
	 * @default false
	 */
	open?: boolean;
	/** Text shown while no option is selected: on the button, or as the text field's placeholder. */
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
		/** Not set: a select-only combobox is a button. Set it to `true` for a text field. */
		editable?: false;
		/** Not available without `editable`: there is no text to filter by. */
		filter?: never;
		/** Not available without `editable`: there is no text to commit. */
		allowCustomValue?: never;
		/** Not available without `allowCustomValue`. */
		oncustomchange?: never;
		/**
		 * Called after the user chose a different option. Not called by a form reset or a parent's `value`.
		 */
		onvaluechange?: (change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void;
	};

/** The members every editable {@link Combobox} takes. */
type ComboboxEditableBase<Value extends string, Data> = {
	/** Makes the combobox a text field that filters the options as the user types. */
	editable: true;
	/**
	 * Decides whether an option stays in the listbox for the text typed so far, in place of the
	 * default match on the label and `keywords`. It is only called while the user is typing.
	 */
	filter?: (option: ComboboxOption<NoInfer<Value>, NoInfer<Data>>, query: string) => boolean;
};

/** An editable combobox whose value is always one of the options. */
type ComboboxEditableStrict<Value extends string, Data> = {
	/**
	 * Text that is not an option reverts to the selected option's label when the field loses focus.
	 * Tab or blur commits the option whose label the text matches exactly (ignoring case and
	 * surrounding spaces), and Tab commits an option the arrow keys moved to. Set it as a literal
	 * (`allowCustomValue` or omitted), not a boolean variable: the props type is a union picked by
	 * the literal, and a boolean variable passes the type check as either member without checking
	 * the callbacks.
	 * @default false
	 */
	allowCustomValue?: false;
	/** Not available without `allowCustomValue`. */
	oncustomchange?: never;
	/**
	 * Called after the user chose a different option, as in a select-only combobox. Not called when
	 * the value is cleared with Escape, or by a form reset or a parent's `value`; use `bind:value`
	 * to follow those.
	 */
	onvaluechange?: (change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void;
} & (ComboboxControlledValue<NoInfer<Value>> | ComboboxDefaultValue<NoInfer<Value>>);

/** An editable combobox whose value is the text the user typed, unless they chose an option. */
type ComboboxEditableCustom<Value extends string, Data> = {
	/**
	 * Commits the typed text as the value on Enter, Tab or blur; the value is then any string. Text
	 * that equals an option's label (ignoring case and surrounding spaces) commits that option's
	 * value instead, reported with its `option` and `source: 'custom'`. Set it as a literal
	 * (`allowCustomValue`), not a boolean variable: the props type is a union picked by the
	 * literal, and a boolean variable passes the type check as either member.
	 */
	allowCustomValue: true;
	/**
	 * Not available with `allowCustomValue`: its changes can be typed text, so they go to
	 * `oncustomchange`. A separate callback keeps `onvaluechange` one type in every mode, which
	 * is what lets TypeScript type an inline handler when `editable` is left out.
	 */
	onvaluechange?: never;
	/** Called after the user chose a different option, typed a value (`source: 'custom'`) or cleared it. Not called by a form reset or a parent's `value`. */
	oncustomchange?: (change: ComboboxCustomChange<NoInfer<Value>, NoInfer<Data>>) => void;
} & (ComboboxControlledValue<string> | ComboboxDefaultValue<string>);

/**
 * Editable {@link Combobox} props: an `<input role="combobox">` that filters the options. Its
 * native attributes go to the input. `allowCustomValue` decides whether the value is held to the
 * options.
 */
export type ComboboxEditableProps<
	Value extends string = string,
	Data = unknown
> = ComboboxInputAttributes &
	ComboboxBaseProps<Value, Data> &
	ComboboxEditableBase<Value, Data> &
	(ComboboxEditableStrict<Value, Data> | ComboboxEditableCustom<Value, Data>);

/** Props of {@link Combobox}: select-only, or `editable`. Single selection; `value` or `defaultValue`, never both. */
export type ComboboxProps<Value extends string = string, Data = unknown> =
	ComboboxSelectOnlyProps<Value, Data> | ComboboxEditableProps<Value, Data>;
