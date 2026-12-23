import type { HTMLAttributes } from 'astro/types';

/** Props of {@link Textarea}. Other attributes, `class` included, go to the `<textarea>`. */
export type TextareaProps = Omit<HTMLAttributes<'textarea'>, 'children' | 'value'> & {
	/** The initial text, which a form reset restores. */
	value?: string;
};
