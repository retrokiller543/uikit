import type { HTMLAttributes } from 'svelte/elements';

/** The axis a {@link Separator} divides along, exposed as its `data-orientation`. */
export type SeparatorOrientation = 'horizontal' | 'vertical';

/** Props of {@link Separator}. Other attributes, `class` included, go to the `<hr>`. */
export type SeparatorProps = Omit<HTMLAttributes<HTMLHRElement>, 'aria-orientation'> & {
	/** The axis the separator divides along. `'vertical'` also sets `aria-orientation`. @default 'horizontal' */
	orientation?: SeparatorOrientation;
};
