import type { HTMLAttributes } from 'astro/types';
import type { HeadingLevel } from '@tosic/uikit-core/markup';

/** Props of {@link EmptyState}. Other attributes, `class` included, go to the root `<div>`. */
export type EmptyStateProps = Omit<HTMLAttributes<'div'>, 'title'> & {
	/** Visible title as text, rendered inside the component's heading. Use the `title` slot for phrasing content. One of the two is required. */
	title?: string;
	/** Level of the title heading, `<h2>` to `<h6>`. @default 2 */
	headingLevel?: HeadingLevel;
};
