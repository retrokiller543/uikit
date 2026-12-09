import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { FeedbackAnnouncement, FeedbackVariant } from '../../utils/feedback.js';

/** Visual treatment of a {@link Callout}, exposed as `data-variant`. It never decides announcement. */
export type CalloutVariant = FeedbackVariant;

/** When assistive technology announces a {@link Callout}, exposed as `data-announcement`. */
export type CalloutAnnouncement = FeedbackAnnouncement;

/**
 * Props of {@link Callout}. Other attributes, `class` included, go to the root `<div>`. The role
 * and live-region attributes belong to `announcement`, so they cannot be set directly.
 */
export type CalloutProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'aria-live' | 'aria-atomic'
> & {
	/** The concise message. */
	children: Snippet;
	/** Optional leading icon. Keep it decorative (`aria-hidden`) unless it adds information. */
	icon?: Snippet;
	/** Visual treatment, independent of `announcement`. @default 'neutral' */
	variant?: CalloutVariant;
	/** Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`. @default 'none' */
	announcement?: CalloutAnnouncement;
};
