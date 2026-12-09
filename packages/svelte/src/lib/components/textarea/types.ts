import type { HTMLTextareaAttributes } from 'svelte/elements';

/** Props of {@link Textarea}. Other attributes, `class` included, go to the `<textarea>`. */
export type TextareaProps = Omit<
	HTMLTextareaAttributes,
	'children' | 'value' | 'defaultValue' | 'defaultvalue'
> & {
	/** Current value. Bind with `bind:value`. */
	value?: string;
	/** Initial value of an unbound textarea, and the value a native form reset restores. */
	defaultValue?: string;
};
