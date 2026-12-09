import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Props of {@link EmptyState}. Other attributes, `class` included, go to the root `<div>`. */
export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> & {
	/** Visible title. Render the heading level that fits the page. */
	title: Snippet;
	/** Optional supporting explanation. */
	description?: Snippet;
	/** Optional illustration. Keep it decorative (`aria-hidden`) unless it adds information. */
	illustration?: Snippet;
	/** Optional controls or links that help the user move past the empty condition. */
	actions?: Snippet;
};
