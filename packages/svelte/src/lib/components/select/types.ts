import type { HTMLSelectAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { SelectOption, SelectOptionGroup } from '@tosic/uikit-core/markup';

export type { SelectOption, SelectOptionGroup };

/** The native change event of a {@link Select}. */
export interface SelectChangeEvent extends Event {
	/** The select element. */
	readonly currentTarget: HTMLSelectElement;
}

/** Native `<select>` attributes, minus those the Select owns. `multiple` and `size` are left out: a Select is a single-choice dropdown. */
type SelectNativeProps = Omit<
	HTMLSelectAttributes,
	'children' | 'value' | 'defaultValue' | 'multiple' | 'size' | 'onchange'
>;

/** Props every {@link Select} takes, however it holds its value. */
type SelectBaseProps<Value extends string> = SelectNativeProps &
	DataDrivenAuthoring<{
		/** Options and option groups, in order. */
		options: readonly (SelectOption<Value> | SelectOptionGroup<Value>)[];
	}> & {
		/**
		 * Text of an empty first option, selected while there is no value. With `required` it is
		 * disabled and the form does not submit while it is selected; otherwise it stays selectable
		 * so users can clear the choice, and it submits an empty value.
		 */
		placeholder?: string;
		/** Called with the native change event after `value` has been updated. */
		onchange?: (event: SelectChangeEvent) => void;
	};

/** {@link Select} props with `value`, for `bind:value`. */
export type SelectControlledProps<Value extends string = string> = SelectBaseProps<Value> & {
	/** Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`. */
	value?: NoInfer<Value>;
	/** Not available with `value`; use one or the other. */
	defaultValue?: never;
};

/** {@link Select} props with `defaultValue`, for a select that keeps its own value. */
export type SelectDefaultProps<Value extends string = string> = SelectBaseProps<Value> & {
	/** Not available with `defaultValue`; use one or the other. */
	value?: never;
	/** Initially selected value, restored by a native form reset. */
	defaultValue?: NoInfer<Value>;
};

/** Props of {@link Select}: `value` or `defaultValue`, never both. */
export type SelectProps<Value extends string = string> =
	SelectControlledProps<Value> | SelectDefaultProps<Value>;
