import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import TagTestHost from './TagTestHost.svelte';

const ignore = ['data-testid', 'data-attached'];

test('renders a passive span token without interactive semantics', async () => {
	const screen = await render(TagTestHost);
	const root = screen.getByTestId('root');
	const tag = root.element();

	expect(tag.tagName).toBe('SPAN');
	await expect.element(root).toHaveAttribute('data-variant', 'neutral');
	expect(tag).not.toHaveAttribute('role');
	expect(tag).not.toHaveAttribute('tabindex');
	expect(tag.querySelector('button')).toBeNull();
	expectContract(tag, 'tag', { ignore });
});

test('exposes the variant as data-variant', async () => {
	const screen = await render(TagTestHost, { variant: 'success' });

	await expect.element(screen.getByTestId('root')).toHaveAttribute('data-variant', 'success');
});

test('forwards native span attributes, events, attachments and class', async () => {
	const onclick = vi.fn();
	const onattach = vi.fn();
	const screen = await render(TagTestHost, { onclick, onattach });
	const root = screen.getByTestId('root');

	await expect.element(root).toHaveAttribute('id', 'category');
	await expect.element(root).toHaveAttribute('title', 'Transaction category');
	await expect.element(root).toHaveClass('custom-tag', { exact: true });
	expect(onattach).toHaveBeenCalledWith(root.element());

	await root.click();
	expect(onclick).toHaveBeenCalledOnce();
});

test('onremove adds a real button named by removeLabel and keeps to the contract', async () => {
	const onremove = vi.fn();
	const onclick = vi.fn();
	const screen = await render(TagTestHost, { removable: true, onremove, onclick });
	const remove = screen.getByRole('button', { name: 'Remove Groceries' });

	await expect.element(remove).toHaveAttribute('type', 'button');
	expect(remove.element().closest('[data-ui-tag]')).toBe(screen.getByTestId('root').element());
	expect(screen.getByTestId('root').element()).not.toHaveAttribute('role');
	expectContract(screen.getByTestId('root').element(), 'tag', { ignore });

	await remove.click();

	expect(onremove).toHaveBeenCalledOnce();
	expect(onremove.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
});

test('the remove button is a tab stop and activates from the keyboard', async () => {
	const onremove = vi.fn();
	const screen = await render(TagTestHost, { removable: true, onremove });
	const remove = screen.getByRole('button', { name: 'Remove Groceries' });

	remove.element().focus();
	await expect.element(remove).toHaveFocus();
	await userEvent.keyboard('{Enter}');

	expect(onremove).toHaveBeenCalledOnce();
});
