import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Props of {@link EmptyState}. Other attributes, `class` included, go to the root `<div>`. */
export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> & {
	/** Visible title. Render the heading level that fits the page. */
	title: Snippet;
	/** Optional supporting explanation. */
	description?: Snippet;
	/** Optional illustration. It is decorative and hidden from assistive technology; anything informative belongs in `description`. */
	illustration?: Snippet;
	/** Optional controls or links that help the user move past the empty condition. */
	actions?: Snippet;
};
