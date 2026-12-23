import type { HTMLAttributes } from 'astro/types';
import type { CalloutAnnouncement, CalloutVariant } from '@tosic/uikit-core/markup';

export type { CalloutAnnouncement, CalloutVariant };

/**
 * Attributes the component owns. They are declared as `never` because TypeScript accepts any
 * hyphenated attribute that is merely omitted.
 */
type OwnedAria = {
	[Name in 'aria-label' | 'aria-labelledby' | 'aria-live' | 'aria-atomic']?: never;
};

/**
 * Props of {@link Callout}. Other attributes, `class` included, go to the root `<div>`. The role
 * and live-region attributes belong to `announcement`, so they cannot be set directly, and a
 * role-less div is not named, so `aria-label` and `aria-labelledby` cannot be set either.
 */
export type CalloutProps = Omit<HTMLAttributes<'div'>, 'role'> &
	OwnedAria & {
		/** Visual treatment, independent of `announcement`. @default 'neutral' */
		variant?: CalloutVariant;
		/** Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`. @default 'none' */
		announcement?: CalloutAnnouncement;
	};
