import { expect, test } from 'vitest';
import { cssLength, skeletonLineWidths } from './skeleton.js';

test.each([
	[0, '0px'],
	[48, '48px'],
	['3rem', '3rem'],
	[undefined, undefined]
])('writes the length %o as %o', (value, css) => {
	expect(cssLength(value)).toBe(css);
});

test.each([0, -3, 1, 1.9, Number.NaN])('keeps one full-width line for %o lines', (lines) => {
	expect(skeletonLineWidths(lines, '68%')).toEqual(['100%']);
});

test('floors the count and gives the last of several lines its own width', () => {
	expect(skeletonLineWidths(3.8, 40)).toEqual(['100%', '100%', 40]);
});
