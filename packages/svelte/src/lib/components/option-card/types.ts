import type { Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';
import type { CardSize, CardVariant } from '../card/types.js';

/** The native control an {@link OptionCard} renders. */
export type OptionCardType = 'radio' | 'checkbox';

/** Which part of the card toggles the choice, exposed as `data-selection-target`. */
export type OptionCardSelectionTarget = 'surface' | 'control';

/** The native change event of an {@link OptionCard}. */
export interface OptionCardChangeEvent extends Event {
	/** The card's radio or checkbox input. */
	readonly currentTarget: HTMLInputElement;
}

/** Native input attributes an OptionCard forwards to its input; `class` goes to the root element. */
type OptionCardNativeProps = Omit<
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
	| 'size'
>;

/** Props shared by both ways of holding the selected state. */
type OptionCardBaseProps = OptionCardNativeProps & {
	/** The native control. Radio cards sharing a `name` keep the browser's grouping and arrow keys. */
	type: OptionCardType;
	/**
	 * The input's accessible name, visually hidden and associated with a `<label>`. It should contain
	 * the visible heading text (WCAG 2.5.3 label in name) and no interactive content.
	 */
	label: Snippet;
	/** Required primary content, in the card's body part. */
	body: Snippet;
	/** Optional media before the header, in the card's media part. */
	media?: Snippet;
	/** Optional leading content, in the card's header part. */
	header?: Snippet;
	/** Optional trailing content, in the card's footer part. */
	footer?: Snippet;
	/**
	 * Interactive content kept above the input and outside the label, such as buttons or links. In
	 * surface mode the label covers the header, body, footer and media, so by pointer only `actions`
	 * is clickable as its own control.
	 */
	actions?: Snippet;
	/**
	 * `surface` stretches the label over the whole card, so it toggles the visible input; `control` shows the input as a dedicated
	 * checkbox or radio that alone toggles the choice.
	 * @default 'surface'
	 */
	selectionTarget?: OptionCardSelectionTarget;
	/** Why the choice is unavailable. It stays visible and is referenced by the input's `aria-describedby`. */
	disabledReason?: Snippet;
	/** Surface treatment of the inner card, exposed as its `data-variant`. @default 'outlined' */
	variant?: CardVariant;
	/** Padding scale of the inner card, exposed as its `data-size`. @default 'medium' */
	size?: CardSize;
	/** Extra description ids, merged with the generated one for `disabledReason`. */
	'aria-describedby'?: string;
	/**
	 * Called with the native change event after the bindable state has been updated. Not called when
	 * another radio of the same name unchecks this card; `selected` still updates.
	 */
	onchange?: (event: OptionCardChangeEvent) => void;
};

/** {@link OptionCard} props with `selected`, for `bind:selected`. */
export type OptionCardControlledProps = OptionCardBaseProps & {
	/** Bindable selected state. Mutually exclusive with `defaultSelected`. @default false */
	selected?: boolean;
	/** Not available with `selected`; use one or the other. */
	defaultSelected?: never;
};

/** {@link OptionCard} props with `defaultSelected`, for a card that keeps its own state. */
export type OptionCardDefaultProps = OptionCardBaseProps & {
	/** Not available with `defaultSelected`; use one or the other. */
	selected?: never;
	/** Initial selected state, restored by a native form reset. @default false */
	defaultSelected?: boolean;
};

/** Props of {@link OptionCard}: `selected` or `defaultSelected`, never both. */
export type OptionCardProps = OptionCardControlledProps | OptionCardDefaultProps;
