import type { Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';

/** How large a {@link Switch} is drawn, exposed as its `data-size`. */
export type SwitchSize = 'small' | 'medium' | 'large';

/** The native change event of a {@link Switch}. */
export interface SwitchChangeEvent extends Event {
	/** The switch input. */
	readonly currentTarget: HTMLInputElement;
}

/** Props shared by both ways of holding the checked state. `class` goes to the root element. */
type SwitchBaseProps = Omit<
	HTMLInputAttributes,
	| 'type'
	| 'role'
	| 'children'
	| 'size'
	| 'checked'
	| 'indeterminate'
	| 'defaultChecked'
	| 'onchange'
	| 'aria-describedby'
> & {
	/** Visible label of the switch. */
	label: Snippet;
	/** Optional supporting content, referenced by the input's `aria-describedby`. */
	description?: Snippet;
	/** Extra description ids, merged with the generated one. */
	'aria-describedby'?: string;
	/** Scale of the switch, exposed as `data-size` for themes. @default 'medium' */
	size?: SwitchSize;
	/** Called with the native change event after the bindable state has been updated. */
	onchange?: (event: SwitchChangeEvent) => void;
};

/** {@link Switch} props with `checked`, for `bind:checked`. */
export type SwitchControlledProps = SwitchBaseProps & {
	/** Bindable checked state. Mutually exclusive with `defaultChecked`. @default false */
	checked?: boolean;
	/** Not available with `checked`; use one or the other. */
	defaultChecked?: never;
};

/** {@link Switch} props with `defaultChecked`, for a switch that keeps its own state. */
export type SwitchDefaultProps = SwitchBaseProps & {
	/** Not available with `defaultChecked`; use one or the other. */
	checked?: never;
	/** Initial checked state, restored by a native form reset. @default false */
	defaultChecked?: boolean;
};

/** Props of {@link Switch}: `checked` or `defaultChecked`, never both. */
export type SwitchProps = SwitchControlledProps | SwitchDefaultProps;
