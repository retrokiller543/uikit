import type { HTMLProgressAttributes } from 'svelte/elements';

/** Exactly one way to name the element: a literal label or a reference to visible text. */
type AccessibleName =
	| {
			/** Accessible name announced for the progress indicator. */
			'aria-label': string;
			'aria-labelledby'?: never;
	  }
	| {
			'aria-label'?: never;
			/** ID reference to visible text that names the progress indicator. */
			'aria-labelledby': string;
	  };

/** Native progress attributes, minus those the component owns. */
type NativeProgressProps = Omit<
	HTMLProgressAttributes,
	| 'children'
	| 'value'
	| 'max'
	| 'role'
	| 'aria-hidden'
	| 'aria-valuemin'
	| 'aria-valuemax'
	| 'aria-valuenow'
	| 'aria-label'
	| 'aria-labelledby'
>;

/** Props of {@link ProgressBar}: one accessible name and an optional value. */
export type ProgressBarProps = NativeProgressProps &
	AccessibleName & {
		/** Current progress. Omit it to render the native indeterminate state. */
		value?: number;
		/** Upper bound for `value`. When omitted, the native default of 1 applies. */
		max?: number;
	};
