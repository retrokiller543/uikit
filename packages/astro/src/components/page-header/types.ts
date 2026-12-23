import type { HTMLAttributes } from 'astro/types';

/**
 * Props of {@link PageHeader}. Other attributes, `class` included, go to the `<header>`. The parts
 * are slots, so `title` is not an attribute here.
 */
export type PageHeaderProps = Omit<HTMLAttributes<'header'>, 'title'>;
