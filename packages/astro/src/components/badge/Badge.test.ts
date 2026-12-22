import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { render } from '../../test/render.js';
import { Badge, type BadgeVariant } from './index.js';

const variants: BadgeVariant[] = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'];
const slots = { default: '<strong>Reconciled</strong>' };

test('renders passive content with the neutral default and no role', async () => {
	const badge = (await render(Badge, { slots })).firstElementChild!;

	expect(badge.localName).toBe('span');
	expect(badge.innerHTML).toBe('<strong>Reconciled</strong>');
	expect(badge.getAttribute('data-variant')).toBe('neutral');
	expect(badge.hasAttribute('role')).toBe(false);
	expectContract(badge, 'badge');
});

test.each(variants)('exposes the variant %s as data-variant', async (variant) => {
	const badge = (await render(Badge, { slots, props: { variant } })).firstElementChild!;

	expect(badge.getAttribute('data-variant')).toBe(variant);
	expectContract(badge, 'badge');
});

test('forwards class and attributes to the span, escaped', async () => {
	const title = '"><script>alert(1)</script>';
	const props = { id: 'account-status', class: 'custom-badge', title };
	const body = await render(Badge, { slots, props });
	const badge = body.firstElementChild!;

	expect(badge.id).toBe('account-status');
	expect(badge.className).toBe('custom-badge');
	expect(badge.getAttribute('title')).toBe(title);
	expect(body.querySelector('script')).toBeNull();
});

test('throws without content', async () => {
	await expect(render(Badge)).rejects.toThrow('Badge: content is required between its tags.');
});
