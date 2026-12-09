import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';

/** One validation problem shown by a {@link Field}. */
export type FieldIssue = {
	/** Text for the user. */
	message: string;
	/** Where in the form data the problem is. */
	path?: readonly (string | number)[];
};

/** Structural subset implemented by SvelteKit remote form fields: anything with an `issues()` reader. */
export type FieldIssueSource<Issue = FieldIssue> = {
	/** The current issues, read reactively; empty or `undefined` when the field is valid. */
	issues(): readonly Issue[] | undefined;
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

/** Props every Field takes, whatever its validation source. */
type FieldBaseProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** Visible label of the control. */
	label: Snippet;
	/** Renders the control with the wiring attributes. Spread them last. */
	control: Snippet<[FieldControlProps]>;
	/** Optional supporting text announced with the control. */
	description?: Snippet;
	/** Overrides the generated control id. */
	controlId?: string;
	/** Marks the field and its control as required. @default false */
	required?: boolean;
	/** Marks the field and its control as disabled. @default false */
	disabled?: boolean;
};

/** A Field that shows no validation feedback. */
type FieldWithoutValidation = {
	/** Not available without validation. */
	field?: never;
	/** Not available without validation. */
	issues?: never;
	/** Not available without validation. */
	errors?: never;
};

/** A Field that reads issues from a reactive source. */
type FieldWithSource<Issue> = {
	/** SvelteKit remote form field or another reactive issue source. */
	field: FieldIssueSource<Issue>;
	/** Not available with `field`; use one or the other. */
	issues?: never;
	/** Rendered only while the field has issues. */
	errors: Snippet<[readonly Issue[]]>;
};

/** A Field that shows issues passed in as data. */
type FieldWithIssues<Issue> = {
	/** Not available with `issues`; use one or the other. */
	field?: never;
	/** Validation issues from a form action or another manually managed form. */
	issues: readonly Issue[] | undefined;
	/** Rendered only while `issues` has entries. */
	errors: Snippet<[readonly Issue[]]>;
};

/** Props of {@link Field}. `field` and `issues` are mutually exclusive sources of validation. */
export type FieldProps<Issue = FieldIssue> = FieldBaseProps &
	(FieldWithoutValidation | FieldWithSource<Issue> | FieldWithIssues<Issue>);

/** Props of {@link Input}: every native input attribute, with `value`, `checked` and `files` bindable. */
export type InputProps = Omit<HTMLInputAttributes, 'children'>;
