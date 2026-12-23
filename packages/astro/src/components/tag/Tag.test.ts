import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { Tag, type TagVariant } from './index.js';

const variants: TagVariant[] = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'];
const slots = { default: '<strong>Groceries</strong>' };

test('renders a passive neutral span without a button', async () => {
	const tag = await renderRoot(Tag, { slots });

	expect(tag.localName).toBe('span');
	expect(tag.innerHTML.trim()).toBe(slots.default);
	expect(tag.getAttribute('data-variant')).toBe('neutral');
	expect(tag.hasAttribute('role')).toBe(false);
	expectContract(tag, 'tag');
});

test.each(variants)('exposes the variant %s as data-variant', async (variant) => {
	const tag = await renderRoot(Tag, { slots, props: { variant } });

	expect(tag.getAttribute('data-variant')).toBe(variant);
	expectContract(tag, 'tag');
});

test('removeLabel adds a button it names', async () => {
	const tag = await renderRoot(Tag, { slots, props: { removeLabel: 'Remove Groceries' } });

	const remove = tag.querySelector('[data-ui-tag-remove]')!;

	expect(remove.localName).toBe('button');
	expect(remove.getAttribute('type')).toBe('button');
	expect(remove.getAttribute('aria-label')).toBe('Remove Groceries');
	expect(remove.querySelector('[aria-hidden="true"]')?.textContent).toBe('×');
	expect(tag.hasAttribute('removelabel')).toBe(false);
	expectContract(tag, 'tag');
});

test.each(['', '  '])('adds no button for the blank label %o', async (removeLabel) => {
	const tag = await renderRoot(Tag, { slots, props: { removeLabel } });

	expect(tag.querySelector('button')).toBeNull();
});

test('forwards class and attributes to the span and leaves slot out', async () => {
	const tag = await expectForwarded(Tag, { slots, props: { title: 'Category' } });

	expect(tag.getAttribute('title')).toBe('Category');
});

test('throws without content', async () => {
	await expect(render(Tag)).rejects.toThrow('Tag: content is required between its tags.');
});
