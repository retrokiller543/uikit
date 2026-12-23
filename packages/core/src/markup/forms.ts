import type { SelectableItemState } from './items.js';

/** One validation problem shown by a {@link Field}. */
export type FieldIssue = {
	/** Text for the user. */
	message: string;
	/** Where in the form data the problem is. */
	path?: readonly (string | number)[];
};

/**
 * The wiring a {@link Field} hands its control: the argument of the `control` snippet in Svelte and
 * of the function child in Astro. Spread it onto the control last.
 */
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

/** Which parts a {@link Field} has and what state it is in: what {@link fieldWiring} works from. */
export type FieldWiringState = {
	/** Start of the ids the Field generates. */
	id: string;
	/** Id of the control, in place of the generated one. */
	controlId?: string;
	/** Whether the Field has a description. */
	described: boolean;
	/** Whether the Field has issues. */
	invalid: boolean;
	/** Whether the control is required. */
	required: boolean;
	/** Whether the control is disabled. */
	disabled: boolean;
};

/** The ids of a {@link Field}'s parts and the wiring of its control. */
export type FieldWiring = {
	/** Id of the description, when there is one. */
	descriptionId?: string;
	/** Id of the errors region, valid or not. */
	errorsId: string;
	/** What the control takes. */
	control: FieldControlProps;
};

/**
 * Connects a Field's label, control, description and errors. The control refers to the errors only
 * while there are issues.
 *
 * @example
 * fieldWiring({ id: 'ui-field-1', described: true, invalid: false, required: true, disabled: false });
 */
export function fieldWiring({
	id,
	controlId,
	described,
	invalid,
	required,
	disabled
}: FieldWiringState): FieldWiring {
	const descriptionId = described ? `${id}-description` : undefined;
	const errorsId = `${id}-errors`;
	const errorId = invalid ? errorsId : undefined;
	const control: FieldControlProps = {
		id: controlId ?? `${id}-control`,
		'aria-describedby': [descriptionId, errorId].filter(Boolean).join(' ') || undefined,
		'aria-errormessage': errorId,
		'aria-invalid': invalid ? true : undefined,
		required: required ? true : undefined,
		disabled: disabled ? true : undefined
	};

	return { descriptionId, errorsId, control };
}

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

/** One radio of a {@link RadioGroup}. Extra members are kept and reach the option template. */
export type RadioGroupOption = {
	/** Native radio value, submitted when the option is selected. Unique and non-empty. */
	value: string;
	/** Visible text naming the radio, unless the option template renders the label instead. */
	label: string;
	/** Supporting text, referenced by the input's `aria-describedby`. */
	description?: string;
	/** Disables only this option. @default false */
	disabled?: boolean;
};

/** What the option template of a {@link RadioGroup} receives about the option it renders. */
export type RadioGroupOptionState = Pick<SelectableItemState, 'selected' | 'disabled'>;

/** One checkbox of a {@link CheckboxGroup}. Extra members are kept and reach the option template. */
export type CheckboxGroupOption = {
	/** Native checkbox value, submitted when the option is checked. Unique and non-empty. */
	value: string;
	/** Visible text naming the checkbox, unless the option template renders the label instead. */
	label: string;
	/** Supporting text, referenced by the input's `aria-describedby`. */
	description?: string;
	/** Disables only this option. @default false */
	disabled?: boolean;
};

/** What the option template of a {@link CheckboxGroup} receives about the option it renders. */
export type CheckboxGroupOptionState = Pick<SelectableItemState, 'selected' | 'disabled'>;

/** One problem listed by a {@link ValidationSummary}: a {@link FieldIssue} that says where to go. */
export type ValidationSummaryIssue = FieldIssue & {
	/** Id of the invalid control, its label or its Field; the issue's link points here. */
	targetId: string;
	/** Name of the field, shown before the message when no `issue` template is given. */
	label?: string;
};
