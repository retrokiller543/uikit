import type { HTMLAttributes } from 'astro/types';
import type { SelectOption, SelectOptionGroup } from '@tosic/uikit-core/markup';

export type { SelectOption, SelectOptionGroup };

/**
 * Props of {@link Select}. Other attributes, `class` included, go to the `<select>`. `multiple` and
 * `size` are left out: a Select is a single-choice dropdown.
 */
export type SelectProps<Value extends string = string> = Omit<
	HTMLAttributes<'select'>,
	'children' | 'value' | 'multiple' | 'size'
> & {
	/** Options and option groups, in order. */
	options: readonly (SelectOption<Value> | SelectOptionGroup<Value>)[];
	/**
	 * Text of an empty first option, selected while there is no value. With `required` it is
	 * disabled and the form does not submit while it is selected; otherwise it stays selectable
	 * so users can clear the choice, and it submits an empty value.
	 */
	placeholder?: string;
	/** The initially selected value, which a form reset restores. */
	value?: NoInfer<Value>;
};
