import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';

/** Surface treatment a theme can style, exposed as `data-variant`. */
export type CardVariant = 'outlined' | 'elevated';

/** Padding scale a theme can style, exposed as `data-size`. */
export type CardSize = 'small' | 'medium' | 'large';

/** Props every {@link Card} takes. Other attributes, `class` included, go to the root `<div>`. */
export type CardBaseProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** Surface treatment, exposed as `data-variant`. @default 'outlined' */
	variant?: CardVariant;
	/** Padding scale, exposed as `data-size`. @default 'medium' */
	size?: CardSize;
};

/** Data-driven content: `body` is required and Card wraps each snippet in its part. */
export type CardFocusedProps = {
	/** Required primary content, wrapped in the body part. */
	body: Snippet;
	/** Optional leading content, wrapped in the header part. */
	header?: Snippet;
	/** Optional trailing content, wrapped in the footer part. */
	footer?: Snippet;
	/** Optional media rendered before the header, wrapped in the media part. */
	media?: Snippet;
	/** Not available in data-driven mode: use the snippets, or switch to manual composition. */
	children?: never;
};

/** Manual composition: `children` holds {@link CardHeader}, {@link CardBody}, {@link CardFooter} or anything else. */
export type CardComposedProps = {
	/** The card's content, composed by hand. */
	children: Snippet;
	/** Not available in manual composition: compose {@link CardBody} instead. */
	body?: never;
	/** Not available in manual composition: compose {@link CardHeader} instead. */
	header?: never;
	/** Not available in manual composition: compose {@link CardFooter} instead. */
	footer?: never;
	/** Not available in manual composition: place the media in `children`. */
	media?: never;
};

/** Native `<a>` attributes a linked card forwards to its stretched anchor. */
export type CardAnchorProps = {
	/** Downloads the target instead of navigating, using this value as the file name. */
	download?: HTMLAnchorAttributes['download'];
	/** Language of the linked resource. */
	hreflang?: HTMLAnchorAttributes['hreflang'];
	/** Space-separated URLs to ping when the link is followed. */
	ping?: HTMLAnchorAttributes['ping'];
	/** Referrer policy for the request, such as `"no-referrer"`. */
	referrerpolicy?: HTMLAnchorAttributes['referrerpolicy'];
	/** Relationship of the target to the page, such as `"noopener"`. */
	rel?: HTMLAnchorAttributes['rel'];
	/** Where to open the target, such as `"_blank"`. */
	target?: HTMLAnchorAttributes['target'];
	/** MIME type hint for the linked resource. */
	type?: HTMLAnchorAttributes['type'];
};

/** A card that is not a link: it has no destination, so it takes no anchor attributes. */
export type CardPlainProps = {
	/** Absent: supplying `href` makes the card a link. */
	href?: never;
	/** Only a linked card has an anchor to name. */
	label?: never;
	/** Only a linked card has actions above the anchor. */
	actions?: never;
	/** Not available: only a linked card has an anchor. */
	download?: never;
	/** Not available: only a linked card has an anchor. */
	hreflang?: never;
	/** Not available: only a linked card has an anchor. */
	ping?: never;
	/** Not available: only a linked card has an anchor. */
	referrerpolicy?: never;
	/** Not available: only a linked card has an anchor. */
	rel?: never;
	/** Not available: only a linked card has an anchor. */
	target?: never;
	/** Not available: only a linked card has an anchor. */
	type?: never;
};

/**
 * A linked card. The destination is a real `<a>` stretched over the card, a sibling of the content
 * rather than a wrapper around it, so independent controls in `actions` stay reachable.
 */
export type CardLinkedProps = CardAnchorProps & {
	/** The destination. Supplying `href` adds the stretched anchor. There is no disabled link state. */
	href: string;
	/** The anchor's accessible name, visually hidden. It should contain the visible heading text (WCAG 2.5.3 label in name). */
	label: Snippet;
	/** Interactive content kept above the stretched anchor, such as buttons or menus. */
	actions?: Snippet;
};

/** Props of {@link Card}: data-driven or composed content, optionally linked with `href`. */
export type CardProps = CardBaseProps &
	(CardFocusedProps | CardComposedProps) &
	(CardPlainProps | CardLinkedProps);

/** Props of {@link CardHeader}. Other attributes go to the `<div>`. */
export type CardHeaderProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** The header's content. */
	children: Snippet;
};

/** Props of {@link CardBody}. Other attributes go to the `<div>`. */
export type CardBodyProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** The body's content. */
	children: Snippet;
};

/** Props of {@link CardFooter}. Other attributes go to the `<div>`. */
export type CardFooterProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** The footer's content. */
	children: Snippet;
};
