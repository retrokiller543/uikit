import type { HTMLAttributes } from 'svelte/elements';

/** Props of {@link Spinner}. Other attributes, `class` included, go to the root `<span>`. */
export type SpinnerProps = Omit<
	HTMLAttributes<HTMLSpanElement>,
	| 'children'
	| 'role'
	| 'aria-hidden'
	| 'aria-label'
	| 'aria-labelledby'
	| 'aria-live'
	| 'aria-atomic'
> & {
	/** Status text announced by assistive technology. Omit it, or pass an empty string, for a decorative spinner. */
	label?: string;
};
