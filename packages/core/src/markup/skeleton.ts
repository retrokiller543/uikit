import type { SkeletonLength } from '../attachments/skeleton/types.js';

/** A skeleton length as CSS: a number is a number of pixels. `undefined` stays unset. */
export function cssLength(value: SkeletonLength): string;
export function cssLength(value: SkeletonLength | undefined): string | undefined;
export function cssLength(value: SkeletonLength | undefined): string | undefined {
	return typeof value === 'number' ? `${value}px` : value;
}

/**
 * The inline size of each line of a text skeleton. `lines` is floored and clamped to at least one,
 * and the final line takes `lastLineWidth` only when there is more than one.
 */
export function skeletonLineWidths(lines: number, lastLineWidth: SkeletonLength): SkeletonLength[] {
	const count = Math.max(1, Math.floor(lines) || 1);

	return Array.from({ length: count }, (_, index) =>
		index === count - 1 && count > 1 ? lastLineWidth : '100%'
	);
}
