import type { HTMLAttributes } from 'astro/types';
import type { BannerAnnouncement, BannerVariant, HeadingLevel } from '@tosic/uikit-core/markup';

export type { BannerAnnouncement, BannerVariant };

/**
 * Attributes the component owns. They are declared as `never` because TypeScript accepts any
 * hyphenated attribute that is merely omitted.
 */
type OwnedAria = {
	[Name in 'aria-label' | 'aria-labelledby' | 'aria-live' | 'aria-atomic']?: never;
};

/**
 * Props of {@link Banner}. Other attributes, `class` included, go to the root `<div>`. The role,
 * live-region attributes and accessible name belong to `announcement` and `title`, so they cannot
 * be set directly.
 */
export type BannerProps = Omit<HTMLAttributes<'div'>, 'title' | 'role'> &
	OwnedAria & {
		/** Visible title as text, rendered inside the component's heading. Use the `title` slot for phrasing content. One of the two is required. */
		title?: string;
		/** Level of the title heading, `<h2>` to `<h6>`. @default 2 */
		headingLevel?: HeadingLevel;
		/** Visual treatment, independent of `announcement`. @default 'neutral' */
		variant?: BannerVariant;
		/** Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`. @default 'none' */
		announcement?: BannerAnnouncement;
	};
