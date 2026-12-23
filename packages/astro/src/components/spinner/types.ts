import type { HTMLAttributes } from 'astro/types';
import type { OwnedAnnouncementAttributes, OwnedAttributes } from '../../internal/owned.js';

/**
 * Props of {@link Spinner}. Other attributes, `class` included, go to the root `<span>`. The role
 * and the ARIA naming and live attributes belong to `label`, so they cannot be set.
 */
export type SpinnerProps = Omit<HTMLAttributes<'span'>, 'role'> &
	OwnedAnnouncementAttributes &
	OwnedAttributes<'aria-hidden'> & {
		/** Status text announced by assistive technology. Without it, or when it is blank, the spinner is decorative. */
		label?: string;
	};
