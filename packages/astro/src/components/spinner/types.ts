import type { HTMLAttributes } from 'astro/types';
import type { OwnedAttributes } from '../../internal/owned.js';

/**
 * Props of {@link Spinner}. Other attributes, `class` included, go to the root `<span>`. The role
 * and the ARIA naming and live attributes belong to `label`, so they cannot be set.
 */
export type SpinnerProps = Omit<HTMLAttributes<'span'>, 'role'> &
	OwnedAttributes<
		'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'aria-live' | 'aria-atomic'
	> & {
		/** Status text announced by assistive technology. Omit it, or pass an empty string, for a decorative spinner. */
		label?: string;
	};
