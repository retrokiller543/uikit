/** Visual treatment of a feedback message. It never decides how the message is announced. */
export type FeedbackVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/** When assistive technology announces a feedback message: never, politely or at once. */
export type FeedbackAnnouncement = 'none' | 'polite' | 'assertive';

/** The live-region attributes a {@link FeedbackAnnouncement} adds; `none` adds none. */
export type AnnouncementAttributes = {
	role?: 'status' | 'alert';
	'aria-live'?: 'polite' | 'assertive';
	'aria-atomic'?: 'true';
};

/**
 * The role and live-region attributes for an announcement mode. The element carrying them is
 * mounted with the mode already set, because a live region is only reliable when it exists before
 * its content changes.
 */
export function announcementAttributes(announcement: FeedbackAnnouncement): AnnouncementAttributes {
	if (announcement === 'none') return {};

	return {
		role: announcement === 'assertive' ? 'alert' : 'status',
		'aria-live': announcement,
		'aria-atomic': 'true'
	};
}
