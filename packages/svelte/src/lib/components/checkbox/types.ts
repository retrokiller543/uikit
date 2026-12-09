import type { Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';

/** The native change event of a {@link Checkbox}. */
export interface CheckboxChangeEvent extends Event {
	/** The checkbox input. */
	readonly currentTarget: HTMLInputElement;
}

/** Native input attributes a Checkbox forwards to its input; `class` goes to the root element. */
type CheckboxNativeProps = Omit<
	HTMLInputAttributes,
	| 'type'
	| 'role'
	| 'children'
	| 'checked'
	| 'defaultChecked'
	| 'onchange'
	| 'aria-describedby'
	| 'aria-label'
	| 'aria-labelledby'
>;

/** How the checkbox is named: a visible `label`, or an ARIA name when there is none. */
type CheckboxNameProps =
	| {
			/** Visible content associated with the checkbox. */
			label: Snippet;
			/** Accessible name used in addition to the label. */
			'aria-label'?: string;
			/** Id of an element that names the checkbox, in addition to the label. */
			'aria-labelledby'?: string;
	  }
	| {
			/** Omit the visible label when the control is named with ARIA. */
			label?: never;
			/** Accessible name, required without a visible label. */
			'aria-label': string;
			/** Id of an element that also names the checkbox. */
			'aria-labelledby'?: string;
	  }
	| {
			/** Omit the visible label when the control is named with ARIA. */
			label?: never;
			/** Not available with `aria-labelledby`; use one or the other. */
			'aria-label'?: never;
			/** Id of the element that names the checkbox, required without a visible label. */
			'aria-labelledby': string;
	  };

/** Props shared by both ways of holding the checked state. */
type CheckboxBaseProps = CheckboxNativeProps &
	CheckboxNameProps & {
		/** Optional supporting content, referenced by the input's `aria-describedby`. */
		description?: Snippet;
		/** Extra description ids, merged with the generated one. */
		'aria-describedby'?: string;
		/** The native mixed state. Bindable; user activation clears it. @default false */
		indeterminate?: boolean;
		/** Called with the native change event after the bindable state has been updated. */
		onchange?: (event: CheckboxChangeEvent) => void;
	};

/** {@link Checkbox} props with `checked`, for `bind:checked`. */
export type CheckboxControlledProps = CheckboxBaseProps & {
	/** Bindable checked state. Mutually exclusive with `defaultChecked`. @default false */
	checked?: boolean;
	/** Not available with `checked`; use one or the other. */
	defaultChecked?: never;
};

/** {@link Checkbox} props with `defaultChecked`, for a checkbox that keeps its own state. */
export type CheckboxDefaultProps = CheckboxBaseProps & {
	/** Not available with `defaultChecked`; use one or the other. */
	checked?: never;
	/** Initial checked state, restored by a native form reset. @default false */
	defaultChecked?: boolean;
};

/** Props of {@link Checkbox}: `checked` or `defaultChecked`, never both. */
export type CheckboxProps = CheckboxControlledProps | CheckboxDefaultProps;
