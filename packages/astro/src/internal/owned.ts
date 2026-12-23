/**
 * Attributes a component owns, so the consumer cannot set them. They are declared as `never`
 * because TypeScript accepts any hyphenated attribute that is merely omitted.
 */
export type OwnedAttributes<Names extends string> = {
	[Name in Names]?: never;
};

/** The role and ARIA value attributes of a native gauge, unset so that the consumer's are dropped. */
export const nativeValueAttributes = {
	role: undefined,
	'aria-hidden': undefined,
	'aria-valuemin': undefined,
	'aria-valuemax': undefined,
	'aria-valuenow': undefined
} as const;

/** The ARIA hiding and value attributes a component with a native gauge owns. */
export type OwnedValueAttributes = OwnedAttributes<
	'aria-hidden' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow'
>;

/** The ARIA naming and live-region attributes a component that announces itself owns. */
export type OwnedAnnouncementAttributes = OwnedAttributes<
	'aria-label' | 'aria-labelledby' | 'aria-live' | 'aria-atomic'
>;
