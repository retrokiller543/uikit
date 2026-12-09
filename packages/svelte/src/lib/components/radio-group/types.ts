import type { Snippet } from 'svelte';
import type { HTMLFieldsetAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring, SelectableItemState } from '../../authoring.js';
import type { SnippetOrLabel } from '../../utils/index.js';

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

/** The native change event of a {@link RadioGroup} option. */
export interface RadioGroupChangeEvent extends Event {
	/** The radio input that became selected. */
	readonly currentTarget: HTMLInputElement;
}

/** The selection logic every option reads. Kept apart from the options so items can be composed later. */
export type RadioGroupModel = {
	/** The native `name` shared by every radio. */
	readonly name: string;
	/** The form the radios belong to, when it is not their ancestor. */
	readonly form: string | undefined;
	/** Whether a radio must be selected before the form submits. */
	readonly required: boolean;
	/** Whether the whole group is disabled. */
	readonly disabled: boolean;
	/** Whether `value` is the selected option. */
	isSelected(value: string): boolean;
	/** Selects `value` after a native change. */
	select(value: string, event: RadioGroupChangeEvent): void;
};

/** Props shared by every way of holding the selection of a {@link RadioGroup}. */
type RadioGroupBaseProps<Option extends RadioGroupOption> = Omit<
	HTMLFieldsetAttributes,
	'children' | 'name' | 'form' | 'disabled' | 'onchange'
> &
	DataDrivenAuthoring<
		{
			/** The radios to render. Keyed by `value`. */
			options: readonly Option[];
		},
		{
			/** Renders the content of an option's label, given the option and its state. The input stays the group's. */
			option?: Snippet<[Option, RadioGroupOptionState]>;
		}
	> & {
		/** The group's name: text, or a snippet for rich content. Rendered in the `<legend>`. */
		legend: SnippetOrLabel;
		/** Not available: options are data-driven, so there is nothing to compose. */
		children?: never;
		/**
		 * Native name shared by every radio. Defaults to a generated name, so the radios group; pass
		 * one to submit under a known key.
		 */
		name?: string;
		/** Id of a `<form>` the radios belong to, when they are outside it. */
		form?: string;
		/** Requires a selection before the form submits. @default false */
		required?: boolean;
		/** Disables every option. @default false */
		disabled?: boolean;
		/** Called after a native change has updated the selected value. */
		onvaluechange?: (value: string, event: RadioGroupChangeEvent) => void;
	};

/** {@link RadioGroup} props with `value`, for `bind:value`. */
export type RadioGroupControlledProps<Option extends RadioGroupOption = RadioGroupOption> =
	RadioGroupBaseProps<Option> & {
		/** Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`. */
		value?: string;
		/** Not available with `value`; use one or the other. */
		defaultValue?: never;
	};

/** {@link RadioGroup} props with `defaultValue`, for a group that keeps its own selection. */
export type RadioGroupDefaultProps<Option extends RadioGroupOption = RadioGroupOption> =
	RadioGroupBaseProps<Option> & {
		/** Not available with `defaultValue`; use one or the other. */
		value?: never;
		/** Initially selected value, restored by a native form reset. */
		defaultValue?: string;
	};

/** Props of {@link RadioGroup}: `value` or `defaultValue`, never both. */
export type RadioGroupProps<Option extends RadioGroupOption = RadioGroupOption> =
	RadioGroupControlledProps<Option> | RadioGroupDefaultProps<Option>;
