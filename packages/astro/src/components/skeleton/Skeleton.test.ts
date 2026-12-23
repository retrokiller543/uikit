import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { renderRoot } from '../../test/render.js';
import { Skeleton, SkeletonLines } from './index.js';

/** The custom property each line of `group` sets for its width. */
function widths(group: Element): (string | null)[] {
	return [...group.children].map((line) => line.getAttribute('style'));
}

test('a block is decorative, rounded and unsized by default', async () => {
	const block = await renderRoot(Skeleton);

	expect(block.localName).toBe('span');
	expect(block.getAttribute('aria-hidden')).toBe('true');
	expect(block.getAttribute('data-shape')).toBe('rounded');
	expect(block.getAttribute('data-ui-skeleton')).toBe('');
	expect(block.getAttribute('data-ui-skeleton-block')).toBe('');
	expect(block.getAttribute('data-ui-skeleton-static')).toBe('');
	expect(block.hasAttribute('style')).toBe(false);
	expectContract(block, 'skeleton');
});

test('a block is sized by its props and drawn as its shape', async () => {
	const props = { width: 48, height: '3rem', minWidth: 0, shape: 'circle' };
	const block = await renderRoot(Skeleton, { props });

	expect(block.getAttribute('data-shape')).toBe('circle');
	expect(block.getAttribute('style')).toBe(
		'--ui-skeleton-width:48px;--ui-skeleton-height:3rem;--ui-skeleton-min-width:0px'
	);
	expectContract(block, 'skeleton');
});

test.each([
	['margin: 0', 'margin: 0;--ui-skeleton-width:48px'],
	[{ marginTop: 0 }, 'margin-top:0;--ui-skeleton-width:48px']
])('keeps the consumer style %o next to its own', async (style, written) => {
	const block = await renderRoot(Skeleton, { props: { width: 48, style } });
	const group = await renderRoot(SkeletonLines, { props: { width: 48, style } });

	expect(block.getAttribute('style')).toBe(written);
	expect(group.getAttribute('style')).toBe(written);
});

test('forwards class and attributes and leaves out slot', async () => {
	const props = { class: 'custom', 'data-row': '1', 'aria-hidden': 'false', slot: 'aside' };
	const block = await renderRoot(Skeleton, { props });

	expect(block.className).toBe('custom');
	expect(block.getAttribute('data-row')).toBe('1');
	expect(block.getAttribute('aria-hidden')).toBe('true');
	expect(block.hasAttribute('slot')).toBe(false);
});

test('a lines group shortens the last of several lines', async () => {
	const props = { lines: 3.8, width: '50%', lastLineWidth: 40 };
	const group = await renderRoot(SkeletonLines, { props });

	expect(group.getAttribute('aria-hidden')).toBe('true');
	expect(group.getAttribute('style')).toBe('--ui-skeleton-width:50%');
	expect(widths(group)).toEqual([
		'--ui-skeleton-width:100%',
		'--ui-skeleton-width:100%',
		'--ui-skeleton-width:40px'
	]);
	expectContract(group, 'skeleton-lines');

	for (const line of group.children) expectContract(line, 'skeleton');
});

test.each([undefined, 0, -2, 1])('keeps one full-width line for %o lines', async (lines) => {
	const group = await renderRoot(SkeletonLines, { props: { lines } });

	expect(widths(group)).toEqual(['--ui-skeleton-width:100%']);
});
