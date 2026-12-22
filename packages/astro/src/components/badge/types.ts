import type { HTMLAttributes } from 'astro/types';
import type { BadgeVariant } from '@tosic/uikit-core/markup';

export type { BadgeVariant };

/** Props of {@link Badge}. Other attributes, `class` included, go to the `<span>`. */
export type BadgeProps = HTMLAttributes<'span'> & {
	/** The status the badge conveys. @default 'neutral' */
	variant?: BadgeVariant;
};
