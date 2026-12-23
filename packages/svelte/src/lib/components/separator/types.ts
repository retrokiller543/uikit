import type { HTMLAttributes } from 'svelte/elements';
import type { SeparatorOrientation } from '@tosic/uikit-core/markup';

export type { SeparatorOrientation };

/** Props of {@link Separator}. Other attributes, `class` included, go to the `<hr>`. */
export type SeparatorProps = Omit<HTMLAttributes<HTMLHRElement>, 'aria-orientation'> & {
	/** The axis the separator divides along. `'vertical'` also sets `aria-orientation`. @default 'horizontal' */
	orientation?: SeparatorOrientation;
};
