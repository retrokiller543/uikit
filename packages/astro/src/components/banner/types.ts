import type { HTMLAttributes } from 'astro/types';
import type { BannerAnnouncement, BannerVariant, HeadingLevel } from '@tosic/uikit-core/markup';
import type { OwnedAttributes } from '../../internal/owned.js';

export type { BannerAnnouncement, BannerVariant };

/**
 * Props of {@link Banner}. Other attributes, `class` included, go to the root `<div>`. The role,
 * live-region attributes and accessible name belong to `announcement` and `title`, so they cannot
 * be set directly.
 */
export type BannerProps = Omit<HTMLAttributes<'div'>, 'title' | 'role'> &
	OwnedAttributes<'aria-label' | 'aria-labelledby' | 'aria-live' | 'aria-atomic'> & {
		/** Visible title as text, rendered inside the component's heading. Use the `title` slot for phrasing content. One of the two is required. */
		title?: string;
		/** Level of the title heading, `<h2>` to `<h6>`. @default 2 */
		headingLevel?: HeadingLevel;
		/** Visual treatment, independent of `announcement`. @default 'neutral' */
		variant?: BannerVariant;
		/** Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`. @default 'none' */
		announcement?: BannerAnnouncement;
	};
