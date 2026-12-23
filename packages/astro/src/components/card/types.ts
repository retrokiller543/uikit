import type { HTMLAttributes } from 'astro/types';
import type { CardSize, CardVariant } from '@tosic/uikit-core/markup';

export type { CardSize, CardVariant };

/** The attributes of the stretched anchor of a linked card. */
type CardAnchorNames =
	'download' | 'hreflang' | 'ping' | 'referrerpolicy' | 'rel' | 'target' | 'type';

/** Props every {@link Card} takes. Other attributes, `class` included, go to the root `<div>`. */
export type CardBaseProps = Omit<HTMLAttributes<'div'>, CardAnchorNames> & {
	/** Surface treatment, exposed as `data-variant`. @default 'outlined' */
	variant?: CardVariant;
	/** Padding scale, exposed as `data-size`. @default 'medium' */
	size?: CardSize;
};

/** A card that is not a link: it has no destination, so it takes no anchor attributes. */
export type CardPlainProps = {
	/** Absent: supplying `href` makes the card a link. */
	href?: never;
} & {
	[Name in CardAnchorNames]?: never;
};

/** A linked card. Its anchor is named by the `label` slot, and the anchor attributes go to it. */
export type CardLinkedProps = Pick<HTMLAttributes<'a'>, CardAnchorNames> & {
	/** The destination. Supplying `href` adds the stretched anchor. There is no disabled link state. */
	href: string;
};

/** Props of {@link Card}, linked with `href`. Its content is given by slots. */
export type CardProps = CardBaseProps & (CardPlainProps | CardLinkedProps);

/** Props of {@link CardHeader}. Other attributes go to the `<div>`. */
export type CardHeaderProps = HTMLAttributes<'div'>;

/** Props of {@link CardBody}. Other attributes go to the `<div>`. */
export type CardBodyProps = HTMLAttributes<'div'>;

/** Props of {@link CardFooter}. Other attributes go to the `<div>`. */
export type CardFooterProps = HTMLAttributes<'div'>;
