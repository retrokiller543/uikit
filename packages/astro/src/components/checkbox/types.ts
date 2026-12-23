import type { HTMLAttributes } from 'astro/types';

/**
 * Props of {@link Checkbox}. `class` goes to the root element and every other attribute to the
 * input. Without a `label`, name the input with `aria-label` or `aria-labelledby`.
 */
export type CheckboxProps = Omit<
	HTMLAttributes<'input'>,
	'type' | 'role' | 'checked' | 'children'
> & {
	/** Visible label as text; use the `label` slot for phrasing content. */
	label?: string;
	/** Supporting text, referenced by the input's `aria-describedby`; or the `description` slot. */
	description?: string;
	/** Whether the checkbox starts checked, and is reset to that. @default false */
	checked?: boolean;
	/**
	 * Whether the checkbox starts in the native mixed state. A small script applies it, since HTML
	 * cannot express it. Activating the checkbox clears it, and a form reset does not bring it back.
	 * @default false
	 */
	indeterminate?: boolean;
};
