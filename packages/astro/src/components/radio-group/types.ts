import type { HTMLAttributes } from 'astro/types';
import type { RadioGroupOption, RadioGroupOptionState } from '@tosic/uikit-core/markup';
import type { Template } from '../../internal/template.js';

export type { RadioGroupOption, RadioGroupOptionState };

/** The props of an `option` template: the option itself, and the state it is rendered in. */
export type RadioGroupTemplateProps<Option extends RadioGroupOption = RadioGroupOption> = {
	/** The option to show, extra fields included. */
	option: Option;
} & RadioGroupOptionState;

/** Props of {@link RadioGroup}. Other attributes, `class` included, go to the root `<fieldset>`. */
export type RadioGroupProps<Option extends RadioGroupOption = RadioGroupOption> = Omit<
	HTMLAttributes<'fieldset'>,
	'name' | 'form' | 'disabled' | 'children'
> & {
	/** The radios to render, in order. Values must be non-empty and unique. */
	options: readonly Option[];
	/**
	 * Renders the content of an option's label in place of its text. It sits inside the `<label>`,
	 * so it must not contain interactive content. `selected` is what the server renders.
	 */
	option?: Template<RadioGroupTemplateProps<NoInfer<Option>>>;
	/** The group's name as text; use the `legend` slot for phrasing content. One is required. */
	legend?: string;
	/**
	 * Native name shared by every radio. Without one, or with an empty one, it is derived from `id`
	 * or generated, so the radios group; pass one to submit under a known key.
	 */
	name?: string;
	/** Id of a `<form>` the radios belong to, when they are outside it. */
	form?: string;
	/** Value of the option that starts selected, and is reset to that. */
	value?: string;
	/** Requires a selection before the form submits. @default false */
	required?: boolean;
	/** Disables every option. @default false */
	disabled?: boolean;
};
