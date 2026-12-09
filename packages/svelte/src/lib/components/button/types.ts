import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { SnippetOrLabel } from '../../utils/index.js';

/** Emphasis or intent a theme can style, exposed as `data-variant`. */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost';

/** Scale a theme can style, exposed as `data-size`. */
export type ButtonSize = 'small' | 'medium' | 'large';

/** Corner treatment a theme can style, exposed as `data-shape`. */
export type ButtonShape = 'default' | 'square' | 'circle';

/** The side of the label the icon, or the loading spinner, sits on. */
export type ButtonIconPlacement = 'start' | 'end';

/** The accessible name: a visible `label`, or for an icon-only button `aria-label` or `aria-labelledby`. */
type ButtonName =
	| {
			/** Visible text or custom label content, which names the button. */
			label: SnippetOrLabel;
	  }
	| {
			/** Absent: an icon-only button is named by an ARIA attribute instead. */
			label?: undefined;
			/** Names an icon-only button, which has no `label`. */
			'aria-label': string;
	  }
	| {
			/** Absent: an icon-only button is named by an ARIA attribute instead. */
			label?: undefined;
			/** Id of the element that names an icon-only button, which has no `label`. */
			'aria-labelledby': string;
	  };

/** Props shared by the button and link forms of {@link Button}. */
type ButtonContentProps = {
	/** Decorative icon rendered beside the label, hidden from assistive technology. */
	icon?: Snippet;
	/** The side of the label the icon sits on. @default 'start' */
	iconPlacement?: ButtonIconPlacement;
	/** Emphasis or intent, exposed as `data-variant`. @default 'primary' */
	variant?: ButtonVariant;
	/** Scale, exposed as `data-size`. @default 'medium' */
	size?: ButtonSize;
	/** Corner treatment, exposed as `data-shape`. @default 'default' */
	shape?: ButtonShape;
	/** Marks the button as filling its container, exposed as `data-full-width`. @default false */
	fullWidth?: boolean;
};

/** Props of a {@link Button} that renders a native `<button>`. Other attributes go to the element. */
export type ActionButtonProps = Omit<
	HTMLButtonAttributes,
	'children' | 'href' | 'aria-busy' | 'aria-label' | 'aria-labelledby'
> &
	ButtonContentProps &
	ButtonName & {
		/** Absent on a button: supplying `href` makes it a link. */
		href?: never;
		/** Native button type. Defaults to `"button"` so the button never submits a form by accident. @default 'button' */
		type?: HTMLButtonAttributes['type'];
		/**
		 * Shows the spinner part in place of the icon, sets `aria-busy` and `aria-disabled`, and ignores
		 * activation while keeping focus on the button. The label stays. Button does not announce
		 * loading. @default false
		 */
		loading?: boolean;
	};

/** Props of a {@link Button} that renders a native `<a>`. Links have no `disabled`, `type` or `loading`. */
export type LinkButtonProps = Omit<
	HTMLAnchorAttributes,
	'children' | 'disabled' | 'type' | 'aria-label' | 'aria-labelledby'
> &
	ButtonContentProps &
	ButtonName & {
		/** The destination. Supplying `href` renders an anchor instead of a button. */
		href: string;
		/** Not available: a link has no native disabled state. */
		disabled?: never;
		/** Not available: a link does not submit forms. */
		type?: never;
		/** Not available: a link has no loading state. */
		loading?: never;
	};

/** Props of {@link Button}: a button, or with `href` a link. */
export type ButtonProps = ActionButtonProps | LinkButtonProps;
