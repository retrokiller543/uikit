import type { HTMLAttributes } from 'svelte/elements';
import type { SkeletonLength } from '@tosic/uikit-core/attachments';

/** Native `<span>` attributes, minus those a skeleton placeholder owns. */
type NativeSkeletonProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'aria-hidden'>;

/** The shape of a {@link Skeleton} block, exposed as `data-shape`. */
export type SkeletonShape = 'rectangle' | 'rounded' | 'circle';

/** Props of {@link Skeleton}. Other attributes, `class` included, go to the root `<span>`. */
export type SkeletonProps = NativeSkeletonProps & {
	/**
	 * Inline size of the block: a number of pixels or any CSS length. Match the loaded element.
	 * @default '100%'
	 */
	width?: SkeletonLength;
	/**
	 * Block size of the block: a number of pixels or any CSS length. Match the loaded element.
	 * Unset, the theme decides.
	 */
	height?: SkeletonLength;
	/** Smallest inline size of the block, as a number of pixels or any CSS length. */
	minWidth?: SkeletonLength;
	/**
	 * Silhouette of the block, exposed as `data-shape`; the theme draws it.
	 * @default 'rounded'
	 */
	shape?: SkeletonShape;
};

/** Props of {@link SkeletonLines}. Other attributes, `class` included, go to the root `<span>`. */
export type SkeletonLinesProps = NativeSkeletonProps & {
	/**
	 * Number of lines, floored and clamped to at least one.
	 * @default 1
	 */
	lines?: number;
	/**
	 * Inline size of the whole group: a number of pixels or any CSS length.
	 * @default '100%'
	 */
	width?: SkeletonLength;
	/**
	 * Inline size of the final line when more than one line is rendered.
	 * @default '68%'
	 */
	lastLineWidth?: SkeletonLength;
};
