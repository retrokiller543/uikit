import type { HTMLAttributes } from 'astro/types';
import type { CheckboxGroupOption, CheckboxGroupOptionState } from '@tosic/uikit-core/markup';
import type { Template } from '../../internal/template.js';

export type { CheckboxGroupOption, CheckboxGroupOptionState };

/** The props of an `option` template: the option itself, and the state it is rendered in. */
export type CheckboxGroupTemplateProps<Option extends CheckboxGroupOption = CheckboxGroupOption> = {
	/** The option to show, extra fields included. */
	option: Option;
} & CheckboxGroupOptionState;

/** Props of {@link CheckboxGroup}. Other attributes, `class` included, go to the root `<fieldset>`. */
export type CheckboxGroupProps<Option extends CheckboxGroupOption = CheckboxGroupOption> = Omit<
	HTMLAttributes<'fieldset'>,
	'name' | 'form' | 'disabled' | 'children'
> & {
	/** The checkboxes to render, in order. Values must be non-empty and unique. */
	options: readonly Option[];
	/**
	 * Renders the content of an option's label in place of its text. It sits inside the `<label>`,
	 * so it must not contain interactive content. `selected` is what the server renders.
	 */
	option?: Template<CheckboxGroupTemplateProps<NoInfer<Option>>>;
	/** The group's name as text; use the `legend` slot for phrasing content. One is required. */
	legend?: string;
	/** Native name shared by every checkbox. Without one the checkboxes submit nothing. */
	name?: string;
	/** Id of a `<form>` the checkboxes belong to, when they are outside it. */
	form?: string;
	/** Values of the options that start checked, and are reset to that. @default [] */
	value?: readonly string[];
	/**
	 * Requires at least one checked option before the form submits. A small script does this: while
	 * none is checked each box carries `required`, so put the hint in the legend or description.
	 * Without JavaScript the form submits with none checked. @default false
	 */
	required?: boolean;
	/** Disables every option. @default false */
	disabled?: boolean;
};
