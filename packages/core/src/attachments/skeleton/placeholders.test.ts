import { afterEach, expect, test, vi } from 'vitest';
import { skeleton } from './index.js';
import { cleanup } from './skeleton.fixtures.js';

afterEach(() => {
	vi.restoreAllMocks();
});

test('generates an expected count for an empty async collection and owns its cleanup', () => {
	const root = document.createElement('ul');
	document.body.append(root);
	const detach = skeleton({ expectedCount: 4, placeholderHeight: 52 })(root);
	const generated = [...root.children];

	expect(generated).toHaveLength(4);
	expect(generated.every((element) => element instanceof HTMLLIElement)).toBe(true);
	expect(generated.every((element) => element.hasAttribute('data-ui-skeleton-generated'))).toBe(
		true
	);
	expect(
		(generated[0] as HTMLElement).style.getPropertyValue('--ui-skeleton-placeholder-height')
	).toBe('52px');
	expect(getComputedStyle(generated[0]).height).toBe('52px');

	cleanup(detach);
	expect(root.children).toHaveLength(0);
	root.remove();
});

test('clones and sanitizes an explicit placeholder template', () => {
	const root = document.createElement('div');
	root.innerHTML = `
		<template data-ui-skeleton-template>
			<article id="transaction-template">
				<a href="/transaction/1"><span>Merchant name</span></a>
				<input name="amount" value="$12.00" />
			</article>
		</template>
	`;
	document.body.append(root);
	const detach = skeleton({ expectedCount: 2 })(root);
	const generated = [...root.querySelectorAll(':scope > [data-ui-skeleton-generated]')];

	expect(generated).toHaveLength(2);
	expect(generated[0]).toBeInstanceOf(HTMLElement);
	expect(generated[0].tagName).toBe('ARTICLE');
	expect(generated[0]).not.toHaveAttribute('id');
	expect(generated[0].querySelector('a')).not.toHaveAttribute('href');
	expect(generated[0].querySelector('input')).not.toHaveAttribute('name');
	expect(generated[0].querySelector('input')).toBeDisabled();

	cleanup(detach);
	expect(root.querySelector('template')).toBeInTheDocument();
	expect(root.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(0);
	root.remove();
});

test('reconciles generated placeholders as real API items progressively arrive', async () => {
	const root = document.createElement('div');
	const list = document.createElement('div');
	list.dataset.list = '';
	root.append(list);
	document.body.append(root);
	const detach = skeleton({ expectedCount: 3, placeholderTarget: '[data-list]' })(root);
	const initialGenerated = [...list.children];

	expect(initialGenerated).toHaveLength(3);

	const realItem = document.createElement('article');
	realItem.textContent = 'Loaded transaction';
	list.prepend(realItem);
	await Promise.resolve();
	await Promise.resolve();

	expect(list.children).toHaveLength(3);
	expect(list.firstElementChild).toBe(realItem);
	expect(realItem.textContent).toBe('Loaded transaction');
	expect(list.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(2);

	cleanup(detach);
	expect(list.children).toHaveLength(1);
	expect(list.firstElementChild).toBe(realItem);
	root.remove();
});

test('visually replaces existing items with a full placeholder set and restores them', () => {
	const root = document.createElement('div');
	const list = document.createElement('ul');
	list.dataset.list = '';
	list.innerHTML = `
		<template data-ui-skeleton-template><li class="placeholder">Loading</li></template>
		<li style="display: grid">Settled one</li>
		<li aria-hidden="false">Settled two</li>
	`;
	root.append(list);
	document.body.append(root);
	const settled = [...list.querySelectorAll(':scope > li')] as HTMLElement[];
	const detach = skeleton({
		expectedCount: 3,
		replaceExisting: true,
		placeholderTarget: '[data-list]'
	})(root);

	expect(list.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(3);
	expect(settled[0].style.display).toBe('none');
	expect(settled[1].style.display).toBe('none');
	expect(settled.every((item) => item.getAttribute('aria-hidden') === 'true')).toBe(true);

	cleanup(detach);

	expect(list.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(0);
	expect(settled[0].style.display).toBe('grid');
	expect(settled[0]).not.toHaveAttribute('aria-hidden');
	expect(settled[1].style.display).toBe('');
	expect(settled[1]).toHaveAttribute('aria-hidden', 'false');
	root.remove();
});
