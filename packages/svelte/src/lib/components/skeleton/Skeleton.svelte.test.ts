import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import Skeleton from './Skeleton.svelte';
import SkeletonLines from './SkeletonLines.svelte';
import SkeletonTestHost from './SkeletonTestHost.svelte';

const ignore = ['data-testid'];

function block(): HTMLElement {
	return document.querySelector<HTMLElement>('[data-ui-skeleton]')!;
}

function lines(group: Element): HTMLElement[] {
	return [...group.querySelectorAll<HTMLElement>('[data-ui-skeleton]')];
}

test('a block is decorative, sized by its props and drawn as its shape', async () => {
	await render(Skeleton, {
		width: 48,
		height: '3rem',
		minWidth: '2rem',
		shape: 'circle',
		class: 'consumer',
		'data-testid': 'avatar'
	});
	const element = block();

	expect(element).toBeInstanceOf(HTMLSpanElement);
	expect(element).toHaveAttribute('aria-hidden', 'true');
	expect(element).toHaveAttribute('data-shape', 'circle');
	expect(element).toHaveClass('consumer', { exact: true });
	expect(element.style.getPropertyValue('--ui-skeleton-width')).toBe('48px');
	expect(element.style.getPropertyValue('--ui-skeleton-height')).toBe('3rem');
	expect(element.style.getPropertyValue('--ui-skeleton-min-width')).toBe('2rem');
	expect(element.getBoundingClientRect().width).toBe(48);
	expect(element.getBoundingClientRect().height).toBe(48);
	expectContract(element, 'skeleton', { ignore });
});

test('a block is rounded and full width by default', async () => {
	await render(Skeleton, { height: 10 });
	const element = block();

	expect(element).toHaveAttribute('data-shape', 'rounded');
	expect(element.style.getPropertyValue('--ui-skeleton-width')).toBe('');
	expect(getComputedStyle(element).display).toBe('block');
	expect(element.getBoundingClientRect().width).toBeGreaterThan(100);
});

test('a lines group draws its lines and shortens the last one only when there are several', async () => {
	await render(SkeletonLines, { lines: 3.8, width: '50%', lastLineWidth: 40 });
	const group = document.querySelector<HTMLElement>('[data-ui-skeleton-lines]')!;
	const widths = lines(group).map((line) => line.style.getPropertyValue('--ui-skeleton-width'));

	expect(group).toHaveAttribute('aria-hidden', 'true');
	expectContract(group, 'skeleton-lines');
	expect(group.style.getPropertyValue('--ui-skeleton-width')).toBe('50%');
	expect(widths).toEqual(['100%', '100%', '40px']);
	for (const line of lines(group)) expectContract(line, 'skeleton');
});

test('a lines group keeps at least one full-width line', async () => {
	const screen = await render(SkeletonLines, { lines: 0 });
	const group = screen.container.querySelector('[data-ui-skeleton-lines]')!;

	expect(lines(group).map((l) => l.style.getPropertyValue('--ui-skeleton-width'))).toEqual([
		'100%'
	]);
});

test('a lines group follows lines changing after mount', async () => {
	const screen = await render(SkeletonLines, { lines: 1 });
	const group = screen.container.querySelector('[data-ui-skeleton-lines]')!;

	await screen.rerender({ lines: 4 });
	expect(lines(group)).toHaveLength(4);
	await screen.rerender({ lines: 2 });
	expect(lines(group)).toHaveLength(2);
});

test('fills generated placeholders from a template, keeping geometry when secure', async () => {
	const screen = await render(SkeletonTestHost);
	const root = document.querySelector<HTMLElement>('[data-ui-skeleton-root]')!;
	const generated = [...root.querySelectorAll<HTMLElement>('[data-ui-skeleton-generated]')];

	expect(generated).toHaveLength(2);
	expect(root).toHaveAttribute('aria-busy', 'true');

	for (const card of generated) {
		expect(card.style.getPropertyValue('--ui-skeleton-placeholder-height')).toBe('5rem');
		expect(card.querySelectorAll('[data-ui-skeleton-lines]')).toHaveLength(2);
		expect(card.querySelectorAll('[data-ui-skeleton]')).toHaveLength(4);
	}

	const [title, paragraph] = generated[0].querySelectorAll<HTMLElement>('[data-ui-skeleton-lines]');
	const circle = generated[0].querySelector<HTMLElement>('[data-shape="circle"]')!;

	expect(title.style.getPropertyValue('--ui-skeleton-width')).toBe('64%');
	expect(lines(paragraph).at(-1)!.style.getPropertyValue('--ui-skeleton-width')).toBe('76%');
	expect(circle.style.getPropertyValue('--ui-skeleton-width')).toBe('32px');
	expect(circle.style.getPropertyValue('--ui-skeleton-height')).toBe('2rem');

	await screen.getByRole('button', { name: 'Finish loading' }).click();

	expect(root.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(0);
});
