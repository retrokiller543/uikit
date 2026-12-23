import type { HTMLAttributes } from 'astro/types';
import type { AccessibleName } from '@tosic/uikit-core/markup';
import type { OwnedValueAttributes } from '../../internal/owned.js';

/** Native progress attributes, minus those the component owns. */
type NativeProgressProps = Omit<
	HTMLAttributes<'progress'>,
	'value' | 'max' | 'role' | 'aria-label' | 'aria-labelledby'
> &
	OwnedValueAttributes;

/** Props of {@link ProgressBar}: one accessible name and an optional value. */
export type ProgressBarProps = NativeProgressProps &
	AccessibleName & {
		/** Current progress. Omit it to render the native indeterminate state. */
		value?: number;
		/** Upper bound for `value`. @default 1 */
		max?: number;
	};
