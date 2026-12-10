import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Props of {@link PageHeader}. Other attributes, `class` included, go to the `<header>`. */
export type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'title'> & {
	/** A breadcrumb trail shown above the title, normally a Breadcrumbs. */
	breadcrumbs?: Snippet;
	/** Short context text shown above the title, such as a section name. */
	eyebrow?: Snippet;
	/** The page title. Render the heading element yourself: the level is yours to pick. */
	title: Snippet;
	/** Supporting text shown below the title. */
	description?: Snippet;
	/** Supplementary facts shown below the description, such as a status or a date. */
	metadata?: Snippet;
	/** Page-level controls shown beside the title: buttons, menus. The header does not manage their focus. */
	actions?: Snippet;
};
