import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** The status a {@link Badge} conveys, exposed as its `data-variant`. */
export type BadgeVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';

/** Props of {@link Badge}. Other attributes, `class` included, go to the `<span>`. */
export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
	/** Status or metadata content rendered inside the badge. */
	children: Snippet;
	/** The status the badge conveys. @default 'neutral' */
	variant?: BadgeVariant;
};
