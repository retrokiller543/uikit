/** Motion of the loading placeholder: a pulsing fade, a sweeping highlight, or none. */
export type SkeletonAnimation = 'pulse' | 'wave' | 'none';
/** A CSS length: a number of pixels or any CSS length string such as `'2rem'`. */
export type SkeletonLength = number | string;

/** Options for {@link skeleton}. */
export type SkeletonOptions = {
	/** Skeleton motion treatment. @default 'wave' */
	animation?: SkeletonAnimation;
	/** Automatically removes skeleton state after this promise settles. */
	promise?: PromiseLike<unknown>;
	/** Physically detaches original descendants from the live DOM while active. @default false */
	secure?: boolean;
	/** Additional elements to paint as complete skeleton blocks. */
	targets?: string;
	/** Subtrees excluded from automatic and explicit skeleton paint. */
	exclude?: string;
	/** Watches DOM updates under the root and skeletonizes new content. @default true */
	observe?: boolean;
	/** Keeps this many direct items in the placeholder target while loading. */
	expectedCount?: number;
	/** Keeps existing items mounted but replaces them visually with generated placeholders. @default false */
	replaceExisting?: boolean;
	/** Descendant collection that receives generated placeholders. Defaults to the attached root. */
	placeholderTarget?: string;
	/** Template used for generated items. Defaults to a direct `template[data-ui-skeleton-template]`. */
	placeholderTemplate?: string;
	/** Reserved block size for generated rows. Match the loaded item size for seamless reveal. @default '2.75rem' */
	placeholderHeight?: SkeletonLength;
	/** Removes the loading subtree from interaction and sequential focus. @default true */
	inert?: boolean;
	/** Sets aria-busy while the attachment is active. @default true */
	busy?: boolean;
	/** Skips the attachment when true, leaving the content untouched. Read when the element mounts. @default false */
	disabled?: boolean;
};

/** Options for the `skeleton(promise, options)` form: every {@link SkeletonOptions} field except `promise`. */
export type SkeletonPromiseOptions = Omit<SkeletonOptions, 'promise'>;
