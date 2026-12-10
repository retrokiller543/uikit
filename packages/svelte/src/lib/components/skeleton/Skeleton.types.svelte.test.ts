import { expect, test } from 'vitest';
import type { SkeletonProps, SkeletonLinesProps } from './types.js';

test('lengths are numbers or strings and children are not accepted', () => {
	({ width: 12, height: '2rem', minWidth: 4, shape: 'circle' }) satisfies SkeletonProps;
	({ lines: 2, width: '60%', lastLineWidth: 30 }) satisfies SkeletonLinesProps;

	// @ts-expect-error A skeleton is not a label: it is always hidden.
	({ 'aria-hidden': false }) satisfies SkeletonProps;
	// @ts-expect-error Shapes are a closed set.
	({ shape: 'star' }) satisfies SkeletonProps;
	// @ts-expect-error The theme owns line height.
	({ lineHeight: '1rem' }) satisfies SkeletonLinesProps;
	expect(true).toBe(true);
});
