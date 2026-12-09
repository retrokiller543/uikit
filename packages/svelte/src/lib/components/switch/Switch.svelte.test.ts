import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import SwitchTestHost from './SwitchTestHost.svelte';

test('is a native checkbox with the switch role, aria-checked and bindable state', async () => {
	const onchange = vi.fn();
	const screen = await render(SwitchTestHost, { required: true, onchange });
	const control = screen.getByRole('switch', { name: 'Notifications' });

	expect(control.element().tagName).toBe('INPUT');
	await expect.element(control).toHaveAttribute('type', 'checkbox');
	await expect.element(control).toHaveAttribute('aria-checked', 'false');
	await expect.element(control).toBeRequired();

	await control.click();

	await expect.element(control).toBeChecked();
	await expect.element(control).toHaveAttribute('aria-checked', 'true');
	await expect.element(screen.getByTestId('switch-state')).toHaveTextContent('checked');
	expect(onchange).toHaveBeenCalledOnce();
	expect([...new FormData(control.element().closest('form')!).entries()]).toEqual([
		['notifications', 'enabled']
	]);
});

test('submits nothing while off and restores the default on reset', async () => {
	const screen = await render(SwitchTestHost, { defaultChecked: true });
	const control = screen.getByRole('switch', { name: 'Notifications' });
	const form = control.element().closest('form')!;

	await control.click();
	await expect.element(control).not.toBeChecked();
	expect([...new FormData(form).entries()]).toEqual([]);

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(control).toBeChecked();
	await expect.element(screen.getByTestId('switch-state')).toHaveTextContent('checked');
});

test('describes the control and keeps to its contract', async () => {
	const screen = await render(SwitchTestHost, { size: 'large', disabled: true });
	const control = screen.getByRole('switch', { name: 'Notifications' });
	const root = control.element().closest('[data-ui-switch]')!;
	const descriptionId = control.element().getAttribute('aria-describedby')!;

	expect(document.getElementById(descriptionId)).toHaveTextContent(
		'Send account updates by email.'
	);
	await expect.element(control).toBeDisabled();
	expect(root).toHaveAttribute('data-size', 'large');
	expect(root).toHaveAttribute('data-state', 'unchecked');
	expectContract(root, 'switch');
});
