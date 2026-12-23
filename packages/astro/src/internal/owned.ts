/**
 * Attributes a component owns, so the consumer cannot set them. They are declared as `never`
 * because TypeScript accepts any hyphenated attribute that is merely omitted.
 */
export type OwnedAttributes<Names extends string> = {
	[Name in Names]?: never;
};
