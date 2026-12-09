import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ToggleTestHost from './ToggleTestHost.svelte';

test('is a button with aria-pressed that keeps to its contract', async () => {
	const screen = await render(ToggleTestHost);
	const toggle = screen.getByRole('button', { name: 'Pin' });

	expect(toggle.element().tagName).toBe('BUTTON');
	await expect.element(toggle).toHaveAttribute('type', 'button');
	await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
	await expect.element(toggle).toHaveAttribute('data-state', 'off');
	await expect.element(toggle).toHaveClass('custom-toggle', { exact: true });
	expectContract(toggle.element(), 'toggle');
});

test('flips when activated and reports the change', async () => {
	const onpressedchange = vi.fn();
	const screen = await render(ToggleTestHost, { onpressedchange });
	const toggle = screen.getByRole('button', { name: 'Pin' });

	await toggle.click();
	await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');
	await expect.element(toggle).toHaveAttribute('data-state', 'on');
	await expect.element(toggle).toHaveTextContent('Pinned');
	expect(onpressedchange).toHaveBeenCalledOnce();
	expect(onpressedchange.mock.calls[0][0]).toMatchObject({ pressed: true, source: 'pointer' });
	expectContract(toggle.element(), 'toggle');
});

test('starts from defaultPressed', async () => {
	const screen = await render(ToggleTestHost, { defaultPressed: true });

	await expect
		.element(screen.getByRole('button', { name: 'Pin' }))
		.toHaveAttribute('aria-pressed', 'true');
});

test('binds pressed in both directions', async () => {
	const screen = await render(ToggleTestHost, { bound: true, pressed: true });
	const toggle = screen.getByRole('button', { name: 'Pin' });

	await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');
	await toggle.click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('false');
});

test('a prevented click cancels the change', async () => {
	const onpressedchange = vi.fn();
	const screen = await render(ToggleTestHost, {
		onpressedchange,
		onclick: (event: MouseEvent) => event.preventDefault()
	});
	const toggle = screen.getByRole('button', { name: 'Pin' });

	await toggle.click();
	await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
	expect(onpressedchange).not.toHaveBeenCalled();
});

test('disabled does not change', async () => {
	const onpressedchange = vi.fn();
	const screen = await render(ToggleTestHost, { disabled: true, onpressedchange });
	const toggle = screen.getByRole('button', { name: 'Pin' });

	await expect.element(toggle).toBeDisabled();
	await toggle.click({ force: true });
	expect(onpressedchange).not.toHaveBeenCalled();
});

test('follows a parent-driven pressed', async () => {
	const screen = await render(ToggleTestHost, { bound: true, pressed: false });
	const toggle = screen.getByRole('button', { name: 'Pin' });

	await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
	await screen.rerender({ bound: true, pressed: true });
	await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');
	await expect.element(toggle).toHaveAttribute('data-state', 'on');
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('true');
	await screen.rerender({ bound: true, pressed: false });
	await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
});
