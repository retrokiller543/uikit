import type { HTMLMeterAttributes } from 'svelte/elements';

/** Exactly one way to name the element: a literal label or a reference to visible text. */
type AccessibleName =
	| {
			/** Accessible name announced for the gauge. */
			'aria-label': string;
			'aria-labelledby'?: never;
	  }
	| {
			'aria-label'?: never;
			/** ID reference to visible text that names the gauge. */
			'aria-labelledby': string;
	  };

/** Native meter attributes, minus those the component owns. */
type NativeMeterProps = Omit<
	HTMLMeterAttributes,
	| 'children'
	| 'value'
	| 'min'
	| 'max'
	| 'low'
	| 'high'
	| 'optimum'
	| 'role'
	| 'aria-hidden'
	| 'aria-valuemin'
	| 'aria-valuemax'
	| 'aria-valuenow'
	| 'aria-label'
	| 'aria-labelledby'
>;

/** Props of {@link Meter}: one accessible name, a value, and optional range thresholds. */
export type MeterProps = NativeMeterProps &
	AccessibleName & {
		/** Current scalar measurement represented by the gauge. */
		value: number;
		/** Lower bound of the measured range. The native default is 0. */
		min?: number;
		/** Upper bound of the measured range. The native default is 1. */
		max?: number;
		/** Upper boundary of the native low range. */
		low?: number;
		/** Lower boundary of the native high range. */
		high?: number;
		/** Value representing the optimum part of the range. */
		optimum?: number;
	};
