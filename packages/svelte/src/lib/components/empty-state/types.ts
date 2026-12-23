import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { SnippetOrLabel } from '../../utils/index.js';
import type { HeadingLevel } from '@tosic/uikit-core/markup';

/** Props of {@link EmptyState}. Other attributes, `class` included, go to the root `<div>`. */
export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> & {
	/** Visible title, rendered inside the component's heading. A string is text; a snippet renders phrasing content only. */
	title: SnippetOrLabel;
	/** Level of the title heading, `<h2>` to `<h6>`. @default 2 */
	headingLevel?: HeadingLevel;
	/** Optional supporting explanation. */
	description?: Snippet;
	/** Optional illustration. It is decorative and hidden from assistive technology; anything informative belongs in `description`. */
	illustration?: Snippet;
	/** Optional controls or links that help the user move past the empty condition. */
	actions?: Snippet;
};
