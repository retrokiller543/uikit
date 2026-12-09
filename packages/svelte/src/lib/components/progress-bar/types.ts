import type { HTMLProgressAttributes } from 'svelte/elements';
import type { AccessibleName } from '../../utils/index.js';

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
		/**
		 * Upper bound for `value`.
		 * @default 1
		 */
		max?: number;
	};
