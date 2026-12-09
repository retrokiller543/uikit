import type { Snippet } from 'svelte';
import type { HTMLFieldsetAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring, SelectableItemState } from '../../authoring.js';
import type { SnippetOrLabel } from '../../utils/index.js';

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

/** The native change event of a {@link CheckboxGroup} option. */
export interface CheckboxGroupChangeEvent extends Event {
	/** The checkbox input that changed. */
	readonly currentTarget: HTMLInputElement;
}

/** The selection logic every option reads. Kept apart from the options so items can be composed later. */
export type CheckboxGroupModel = {
	/** The native `name` shared by every checkbox, if any. */
	readonly name: string | undefined;
	/** The form the checkboxes belong to, when it is not their ancestor. */
	readonly form: string | undefined;
	/** Whether the checkboxes are `required`: set while nothing is checked, so one is enough. */
	readonly required: boolean;
	/** Whether the whole group is disabled. */
	readonly disabled: boolean;
	/** Whether `value` is part of the selection. */
	isSelected(value: string): boolean;
	/** Adds or removes `value` after a native change. */
	select(value: string, checked: boolean, event: CheckboxGroupChangeEvent): void;
};

/** Props shared by every way of holding the selection of a {@link CheckboxGroup}. */
type CheckboxGroupBaseProps<Option extends CheckboxGroupOption> = Omit<
	HTMLFieldsetAttributes,
	'children' | 'name' | 'form' | 'disabled' | 'onchange'
> &
	DataDrivenAuthoring<
		{
			/** The checkboxes to render. Keyed by `value`. */
			options: readonly Option[];
		},
		{
			/** Renders the content of an option's label, given the option and its state. The input stays the group's. */
			option?: Snippet<[Option, CheckboxGroupOptionState]>;
		}
	> & {
		/** The group's name: text, or a snippet for rich content. Rendered in the `<legend>`. */
		legend: SnippetOrLabel;
		/** Not available: options are data-driven, so there is nothing to compose. */
		children?: never;
		/** Native name shared by every checkbox. Without one the checkboxes submit nothing. */
		name?: string;
		/** Id of a `<form>` the checkboxes belong to, when they are outside it. */
		form?: string;
		/**
		 * Requires at least one checked option before the form submits. Each box carries `required`
		 * while none is checked, so put the hint in the legend or description. @default false
		 */
		required?: boolean;
		/** Disables every option. @default false */
		disabled?: boolean;
		/** Called after a native change has updated the selected values, in the order they were checked. */
		onvaluechange?: (value: readonly string[], event: CheckboxGroupChangeEvent) => void;
	};

/** {@link CheckboxGroup} props with `value`, for `bind:value`. */
export type CheckboxGroupControlledProps<Option extends CheckboxGroupOption = CheckboxGroupOption> =
	CheckboxGroupBaseProps<Option> & {
		/** Bindable selected values. Mutually exclusive with `defaultValue`. @default [] */
		value?: readonly string[];
		/** Not available with `value`; use one or the other. */
		defaultValue?: never;
	};

/** {@link CheckboxGroup} props with `defaultValue`, for a group that keeps its own selection. */
export type CheckboxGroupDefaultProps<Option extends CheckboxGroupOption = CheckboxGroupOption> =
	CheckboxGroupBaseProps<Option> & {
		/** Not available with `defaultValue`; use one or the other. */
		value?: never;
		/** Initially selected values, restored by a native form reset. @default [] */
		defaultValue?: readonly string[];
	};

/** Props of {@link CheckboxGroup}: `value` or `defaultValue`, never both. */
export type CheckboxGroupProps<Option extends CheckboxGroupOption = CheckboxGroupOption> =
	CheckboxGroupControlledProps<Option> | CheckboxGroupDefaultProps<Option>;
