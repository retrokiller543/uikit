import type { HTMLAttributes } from 'astro/types';
import type {
	ButtonIconPlacement,
	ButtonShape,
	ButtonSize,
	ButtonVariant
} from '@tosic/uikit-core/markup';
import type { OwnedAttributes } from '../../internal/owned.js';

export type { ButtonIconPlacement, ButtonShape, ButtonSize, ButtonVariant };

/**
 * Props shared by the button and link forms of {@link Button}. TypeScript cannot see slots, so a
 * missing accessible name is reported while rendering.
 */
type ButtonContentProps = {
	/** Visible text, which names the button. Use the `label` slot for phrasing content. Without either, `aria-label` or `aria-labelledby` is required. */
	label?: string;
	/** The side of the label the icon, or the loading spinner, sits on. @default 'start' */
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
export type ActionButtonProps = HTMLAttributes<'button'> &
	OwnedAttributes<'aria-busy' | 'aria-disabled'> &
	ButtonContentProps & {
		/** Absent on a button: supplying `href` makes it a link. */
		href?: never;
		/** Native button type. Defaults to `"button"` so the button never submits a form by accident. @default 'button' */
		type?: HTMLAttributes<'button'>['type'];
		/**
		 * Shows the spinner part in place of the icon and sets `aria-busy`, `aria-disabled` and
		 * `data-loading`. Clicks are ignored while `data-loading` is set. @default false
		 */
		loading?: boolean;
	};

/** Props of a {@link Button} that renders a native `<a>`. Links have no `disabled`, `type` or `loading`. */
export type LinkButtonProps = Omit<HTMLAttributes<'a'>, 'href' | 'type'> &
	ButtonContentProps & {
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
