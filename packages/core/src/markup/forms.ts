import type { SelectableItemState } from './items.js';

/** One validation problem shown by a {@link Field}. */
export type FieldIssue = {
	/** Text for the user. */
	message: string;
	/** Where in the form data the problem is. */
	path?: readonly (string | number)[];
};

/** What a {@link Field} hands its `control` snippet. Spread it onto the control last. */
export type FieldControlProps = {
	/** Id the label points at. */
	id: string;
	/** Ids of the description and, while invalid, the errors. */
	'aria-describedby'?: string;
	/** Id of the errors, set only while invalid. */
	'aria-errormessage'?: string;
	/** `true` while there are issues. */
	'aria-invalid'?: true;
	/** `true` when the field is required. */
	required?: true;
	/** `true` when the field is disabled. */
	disabled?: true;
};

/** One `<option>` of a {@link Select}. */
export type SelectOption<Value extends string = string> = {
	/** Submitted and bound value. Unique and non-empty: the empty value belongs to the placeholder. */
	value: Value;
	/** Text of the option. */
	label: string;
	/**
	 * Disables this option alone.
	 * @default false
	 */
	disabled?: boolean;
};

/** An `<optgroup>` of a {@link Select}: a labelled run of options. */
export type SelectOptionGroup<Value extends string = string> = {
	/** Label of the group, shown above its options. */
	label: string;
	/** The options of the group, in order. */
	options: readonly SelectOption<Value>[];
	/**
	 * Disables every option of the group.
	 * @default false
	 */
	disabled?: boolean;
};

/** One radio of a {@link RadioGroup}. Extra members are kept and reach the `option` snippet. */
export type RadioGroupOption = {
	/** Native radio value, submitted when the option is selected. Unique and non-empty. */
	value: string;
	/** Visible text naming the radio, unless the `option` snippet renders the label instead. */
	label: string;
	/** Supporting text, referenced by the input's `aria-describedby`. */
	description?: string;
	/** Disables only this option. @default false */
	disabled?: boolean;
};

/** What the `option` snippet of a {@link RadioGroup} receives about the option it renders. */
export type RadioGroupOptionState = Pick<SelectableItemState, 'selected' | 'disabled'>;

/** One checkbox of a {@link CheckboxGroup}. Extra members are kept and reach the `option` snippet. */
export type CheckboxGroupOption = {
	/** Native checkbox value, submitted when the option is checked. Unique and non-empty. */
	value: string;
	/** Visible text naming the checkbox, unless the `option` snippet renders the label instead. */
	label: string;
	/** Supporting text, referenced by the input's `aria-describedby`. */
	description?: string;
	/** Disables only this option. @default false */
	disabled?: boolean;
};

/** What the `option` snippet of a {@link CheckboxGroup} receives about the option it renders. */
export type CheckboxGroupOptionState = Pick<SelectableItemState, 'selected' | 'disabled'>;

/** One problem listed by a {@link ValidationSummary}: a {@link FieldIssue} that says where to go. */
export type ValidationSummaryIssue = FieldIssue & {
	/** Id of the invalid control, its label or its Field; the issue's link points here. */
	targetId: string;
	/** Name of the field, shown before the message when no `issue` template is given. */
	label?: string;
};
