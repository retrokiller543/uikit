import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import CardTestHost from './CardTestHost.svelte';

test('renders data-driven content in order and keeps to its contract', async () => {
	const screen = await render(CardTestHost);
	const card = screen.getByRole('article', { name: 'Account' });
	const element = card.element();

	await expect.element(card).toHaveAttribute('data-variant', 'outlined');
	await expect.element(card).toHaveAttribute('data-size', 'medium');
	await expect.element(card).toHaveClass('custom-card', { exact: true });
	await expect.element(card).not.toHaveAttribute('data-linked');
	expect(
		[...element.children].map((child) =>
			['media', 'header', 'body', 'footer'].find((part) =>
				child.hasAttribute(`data-ui-card-${part}`)
			)
		)
	).toEqual(['media', 'header', 'body', 'footer']);
	expect(element.querySelector('a')).toBeNull();
	expectContract(element, 'card');
});

test('exposes variant and size', async () => {
	const screen = await render(CardTestHost, { variant: 'elevated', size: 'large' });
	const card = screen.getByRole('article', { name: 'Account' });

	await expect.element(card).toHaveAttribute('data-variant', 'elevated');
	await expect.element(card).toHaveAttribute('data-size', 'large');
});

test('composes parts by hand and forwards their attributes', async () => {
	const screen = await render(CardTestHost, { mode: 'composed' });
	const element = screen.container.querySelector('[data-ui-card]')!;

	expect(element.querySelector('[data-ui-card-header]')?.classList.contains('custom-header')).toBe(
		true
	);
	expect(element.querySelector('[data-ui-card-body]')?.textContent).toBe('Body');
	expect(element.querySelector('[data-ui-card-footer]')?.textContent).toBe('Footer');
	expectContract(element, 'card');
});

test('with href is a stretched link named by its label, with actions beside it', async () => {
	const onclick = vi.fn();
	const screen = await render(CardTestHost, { mode: 'linked', onclick });
	const link = screen.getByRole('link', { name: 'Open Everyday account' });
	const root = screen.container.querySelector('[data-ui-card]')!;

	await expect.element(link).toHaveAttribute('href', '/accounts/everyday');
	await expect.element(link).toHaveAttribute('target', '_blank');
	await expect.element(link).toHaveAttribute('data-ui-card-link');
	expect(root.hasAttribute('data-linked')).toBe(true);
	expect(link.element().parentElement).toBe(root);
	expect(link.element().closest('[data-ui-card-body]')).toBeNull();
	expectContract(root, 'card');

	await screen.getByRole('button', { name: 'More actions' }).click();
	expect(onclick).toHaveBeenCalledOnce();
});
