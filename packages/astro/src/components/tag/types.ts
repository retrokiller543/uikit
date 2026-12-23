import type { HTMLAttributes } from 'astro/types';
import type { TagVariant } from '@tosic/uikit-core/markup';

export type { TagVariant };

/** Props of {@link Tag}. Other attributes, `class` included, go to the `<span>`. */
export type TagProps = HTMLAttributes<'span'> & {
	/** The tone of the tag. @default 'neutral' */
	variant?: TagVariant;
	/** Accessible name of the remove button, such as `Remove Groceries`. Setting it adds the button. */
	removeLabel?: string;
};
