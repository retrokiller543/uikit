import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { SnippetOrLabel } from '../../utils/index.js';
import type { FeedbackAnnouncement, FeedbackVariant } from '../../utils/feedback.js';

/** Visual treatment of a {@link Banner}, exposed as `data-variant`. It never decides announcement. */
export type BannerVariant = FeedbackVariant;

/** When assistive technology announces a {@link Banner}, exposed as `data-announcement`. */
export type BannerAnnouncement = FeedbackAnnouncement;

/**
 * Props of {@link Banner}. Other attributes, `class` included, go to the root `<div>`. The role,
 * live-region attributes and accessible name belong to `announcement` and `title`, so they cannot
 * be set directly.
 */
export type BannerProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'title' | 'role' | 'aria-label' | 'aria-labelledby' | 'aria-live' | 'aria-atomic'
> & {
	/** Visible title, rendered inside the component's heading. A string is text; a snippet renders phrasing content only. It names an announced Banner. */
	title: SnippetOrLabel;
	/** Level of the title heading, `<h2>` to `<h6>`. @default 2 */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/** The explanatory content. */
	children: Snippet;
	/** Optional leading icon. Keep it decorative (`aria-hidden`) unless it adds information. */
	icon?: Snippet;
	/** Optional controls or links that belong to the message. */
	actions?: Snippet;
	/** Visual treatment, independent of `announcement`. @default 'neutral' */
	variant?: BannerVariant;
	/** Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`. @default 'none' */
	announcement?: BannerAnnouncement;
};
