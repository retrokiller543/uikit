import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';
import type { FieldIssue, FieldControlProps } from '@tosic/uikit-core/markup';

export type { FieldIssue, FieldControlProps };

/** Structural subset implemented by SvelteKit remote form fields: anything with an `issues()` reader. */
export type FieldIssueSource<Issue = FieldIssue> = {
	/** The current issues, read reactively; empty or `undefined` when the field is valid. */
	issues(): readonly Issue[] | undefined;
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
