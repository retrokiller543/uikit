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

/** The interaction that cleared a {@link Combobox}. */
export type ComboboxClearSource = 'escape';

/** What a strict editable {@link Combobox} reports after the user cleared its value. */
export interface ComboboxClear<Value extends string = string, Data = unknown> {
	/** The value that was cleared. */
	readonly previousValue: Value;
	/** The option that was selected, if the value was one of the options. */
	readonly previousOption: ComboboxOption<Value, Data> | undefined;
	/** The interaction that cleared it: the second Escape, which empties the field. */
	readonly source: ComboboxClearSource;
}

/** The change of a `multiple` {@link Combobox}, after the user added or removed one value. */
export interface ComboboxMultipleChange<Value extends string = string, Data = unknown> {
	/** The selected values after the change, in the order they were selected. A plain array. */
	readonly value: Value[];
	/** The selected values before the change. A plain array. */
	readonly previousValue: Value[];
	/** The option that was added or removed. */
	readonly option: ComboboxOption<Value, Data>;
	/** Whether `option` was added (`true`) or removed (`false`). */
	readonly selected: boolean;
	/** The interaction that added or removed it. */
	readonly source: ComboboxChangeSource;
}

/** What a `multiple` {@link Combobox}'s `selected` snippet receives about the value it renders. */
export interface ComboboxSelectedState {
	/** Whether the value has a remove button next to it. */
	readonly removable: boolean;
	/** Whether its option is disabled, so the value cannot be removed. */
	readonly disabled: boolean;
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
	/**
	 * Name the selected value is submitted under; with `multiple`, every value is submitted under it.
	 * Without it, nothing is submitted.
	 */
	name?: string;
	/** Id of a `<form>` the combobox belongs to, when it is outside it. */
	form?: string;
	/**
	 * Requires a selection before the form submits: with `multiple`, at least one value.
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

/** The members that keep a single-value {@link Combobox} apart from a `multiple` one. */
type ComboboxSingle = {
	/** Not set: one value. Set it to `true` to select several. */
	multiple?: false;
	/** Not available without `multiple`: one value shows in the field itself. */
	selected?: never;
	/** Not available without `multiple`. */
	removable?: never;
	/** Not available without `multiple`. */
	removeLabel?: never;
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
	ComboboxSingle &
	(ComboboxControlledValue<NoInfer<Value>> | ComboboxDefaultValue<NoInfer<Value>>) & {
		/** Not set: a select-only combobox is a button. Set it to `true` for a text field. */
		editable?: false;
		/** Not available without `editable`: there is no text to filter by. */
		filter?: never;
		/** Not available without `editable`: there is no text to commit. */
		allowCustomValue?: never;
		/** Not available without `allowCustomValue`. */
		oncustomchange?: never;
		/** Not available without `editable`: a button never clears its value. */
		onclear?: never;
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
	 * the value is cleared with Escape (see `onclear`), or by a form reset or a parent's `value`;
	 * use `bind:value` to follow those.
	 */
	onvaluechange?: (change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void;
	/**
	 * Called after the user cleared the value with the second Escape, once per clear and only when
	 * there was a value. Not called by a form reset or a parent's `value`.
	 */
	onclear?: (clear: ComboboxClear<NoInfer<Value>, NoInfer<Data>>) => void;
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
	/** Not available with `allowCustomValue`: Escape reports `source: 'clear'` to `oncustomchange`. */
	onclear?: never;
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
	ComboboxSingle &
	ComboboxEditableBase<Value, Data> &
	(ComboboxEditableStrict<Value, Data> | ComboboxEditableCustom<Value, Data>);

/** Several selected values held in a bindable `value`. */
export type ComboboxControlledValues<Value> = {
	/**
	 * Bindable selected values, in the order they were selected; `undefined` is no value. Mutually
	 * exclusive with `defaultValue`.
	 */
	value?: readonly Value[];
	/** Not available with `value`; use one or the other. */
	defaultValue?: never;
};

/** Several selected values the combobox keeps itself, starting from `defaultValue`. */
export type ComboboxDefaultValues<Value> = {
	/** Not available with `defaultValue`; use one or the other. */
	value?: never;
	/** Initially selected values, restored by a native form reset. */
	defaultValue?: readonly Value[];
};

/** The members every `multiple` {@link Combobox} takes. */
type ComboboxMultipleBase<Value extends string, Data> = {
	/**
	 * Selects several values: `value` is an array, and the listbox stays open while the user adds and
	 * removes them. Read when the combobox mounts.
	 */
	multiple: true;
	/**
	 * Renders a selected value's content in place of its option's `label`. It renders inside the
	 * value's element, next to its remove button, so it must not contain interactive content.
	 */
	selected?: Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxSelectedState]>;
	/**
	 * Gives each selected value a remove button, and lets Backspace in an empty text field remove the
	 * last one. Values of disabled options stay.
	 * @default false
	 */
	removable?: boolean;
	/**
	 * The accessible name of a value's remove button.
	 * @default (option) => 'Remove ' + option.label
	 */
	removeLabel?: (option: ComboboxOption<NoInfer<Value>, NoInfer<Data>>) => string;
	/** Not available with `multiple`: every value is one of the options. */
	allowCustomValue?: never;
	/** Not available with `multiple`. */
	oncustomchange?: never;
	/** Not available with `multiple`: Escape never clears the values. */
	onclear?: never;
	/**
	 * Called after the user added or removed a value, with the new array. Not called by a form
	 * reset or a parent's `value`.
	 */
	onvaluechange?: (change: ComboboxMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** A `multiple` combobox opened from a button. */
type ComboboxMultipleSelectOnly = ComboboxTriggerAttributes & {
	/** Not set: the listbox opens from a button. Set it to `true` to search the options. */
	editable?: false;
	/** Not available without `editable`: there is no text to filter by. */
	filter?: never;
};

/** A `multiple` combobox whose text field searches the options. */
type ComboboxMultipleEditable<Value extends string, Data> = ComboboxInputAttributes &
	ComboboxEditableBase<Value, Data>;

/**
 * `multiple` {@link Combobox} props: the selected values, shown before a button or, with
 * `editable`, a text field that filters the options.
 */
export type ComboboxMultipleProps<
	Value extends string = string,
	Data = unknown
> = ComboboxBaseProps<Value, Data> &
	ComboboxMultipleBase<Value, Data> &
	(ComboboxControlledValues<NoInfer<Value>> | ComboboxDefaultValues<NoInfer<Value>>) &
	(ComboboxMultipleSelectOnly | ComboboxMultipleEditable<Value, Data>);

/**
 * Props of {@link Combobox}: select-only, `editable`, or `multiple` with or without `editable`.
 * `value` or `defaultValue`, never both.
 */
export type ComboboxProps<Value extends string = string, Data = unknown> =
	| ComboboxSelectOnlyProps<Value, Data>
	| ComboboxEditableProps<Value, Data>
	| ComboboxMultipleProps<Value, Data>;

/**
 * The props the Combobox component declares: {@link ComboboxProps}, with `multiple` also setting
 * the `Multiple` type parameter, which keeps the other mode out. Svelte's type checker does not
 * narrow the union by a member that is left out, so this is what types an inline `onvaluechange`
 * whether or not `multiple` is set. Internal.
 */
export type ComboboxComponentProps<
	Value extends string,
	Data,
	Multiple extends boolean
> = ComboboxProps<Value, Data> & { multiple?: Multiple } & ([Multiple] extends [true]
		? { multiple: true }
		: { multiple?: false });
