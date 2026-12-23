import type { HTMLAttributes } from 'astro/types';
import type { FieldControlProps, FieldIssue } from '@tosic/uikit-core/markup';
import type { Template } from '../../internal/template.js';

export type { FieldControlProps, FieldIssue };

/** The props of an `errors` template. */
export type FieldErrorsTemplateProps<Issue = FieldIssue> = {
	/** The issues of the field, at least one. */
	issues: readonly Issue[];
};

/** Props every Field takes, with or without validation. */
type FieldBaseProps = HTMLAttributes<'div'> & {
	/** Visible label of the control, as text; use the `label` slot for phrasing content. */
	label?: string;
	/** Supporting text announced with the control; use the `description` slot for markup. */
	description?: string;
	/** Id of the control, in place of the generated one. */
	controlId?: string;
	/** Marks the field and its control as required. @default false */
	required?: boolean;
	/** Marks the field and its control as disabled. @default false */
	disabled?: boolean;
};

/** A Field that shows no validation feedback. */
type FieldWithoutValidation = {
	/** Not available without `errors`. */
	issues?: never;
	/** Not available without `issues`. */
	errors?: never;
};

/** A Field that shows the issues of a submitted form. */
type FieldWithIssues<Issue> = {
	/** Validation issues from a form action or another manually managed form. */
	issues: readonly Issue[] | undefined;
	/** Fills the errors region. Rendered only while `issues` has entries. */
	errors: Template<FieldErrorsTemplateProps<NoInfer<Issue>>>;
};

/** Props of {@link Field}. Other attributes, `class` included, go to the root `<div>`. */
export type FieldProps<Issue = FieldIssue> = FieldBaseProps &
	(FieldWithoutValidation | FieldWithIssues<Issue>);

/** Props of {@link Input}: every native input attribute. `value` and `checked` are initial ones. */
export type InputProps = Omit<HTMLAttributes<'input'>, 'children'>;
