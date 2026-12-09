import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import CheckboxTestHost from './CheckboxTestHost.svelte';

test('preserves native submission, required, change, and bindable state', async () => {
	const onchange = vi.fn((event: Event) => ({
		control: event.currentTarget,
		checked: (event.currentTarget as HTMLInputElement).checked
	}));
	const screen = await render(CheckboxTestHost, {
		required: true,
		form: 'checkbox-form',
		onchange
	});
	const control = screen.getByRole('checkbox', { name: 'Accept terms' });

	await expect.element(control).toHaveAttribute('name', 'consent');
	await expect.element(control).toHaveAttribute('value', 'accepted');
	await expect.element(control).toHaveAttribute('form', 'checkbox-form');
	await expect.element(control).toBeRequired();
	expect((control.element() as HTMLInputElement).checkValidity()).toBe(false);

	await control.click();

	await expect.element(control).toBeChecked();
	await expect.element(screen.getByTestId('checkbox-state')).toHaveTextContent('checked');
	expect(onchange).toHaveReturnedWith({ control: control.element(), checked: true });
	expect([...new FormData(document.querySelector('form')!).entries()]).toEqual([
		['consent', 'accepted']
	]);
});

test('sets the native indeterminate property and lets activation clear it', async () => {
	const screen = await render(CheckboxTestHost, { indeterminate: true });
	const control = screen.getByRole('checkbox', { name: 'Accept terms' });

	expect((control.element() as HTMLInputElement).indeterminate).toBe(true);
	expect(control.element().closest('[data-ui-checkbox]')).toHaveAttribute(
		'data-state',
		'indeterminate'
	);
	await expect.element(screen.getByTestId('checkbox-state')).toHaveTextContent('indeterminate');

	await control.click();

	expect((control.element() as HTMLInputElement).indeterminate).toBe(false);
	await expect.element(screen.getByTestId('checkbox-state')).toHaveTextContent('checked');
});

test('synchronizes bindable state after native form reset', async () => {
	const screen = await render(CheckboxTestHost, { defaultChecked: true, form: 'checkbox-form' });
	const control = screen.getByRole('checkbox', { name: 'Accept terms' });

	await control.click();
	await expect.element(control).not.toBeChecked();

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(control).toBeChecked();
	await expect.element(screen.getByTestId('checkbox-state')).toHaveTextContent('checked');
});

test('honors disabled behavior and external updates', async () => {
	const screen = await render(CheckboxTestHost, { disabled: true });
	const control = screen.getByRole('checkbox', { name: 'Accept terms' });

	await expect.element(control).toBeDisabled();
	await control.click({ force: true });
	await expect.element(control).not.toBeChecked();

	await screen.getByRole('button', { name: 'Check externally' }).click();
	await expect.element(control).toBeChecked();
});

test('keeps to its contract with copy and supports a compact control without it', async () => {
	const full = await render(CheckboxTestHost, { disabled: true });
	const fullRoot = full
		.getByRole('checkbox', { name: 'Accept terms' })
		.element()
		.closest('[data-ui-checkbox]')!;

	expectContract(fullRoot, 'checkbox');
	expect(fullRoot).toHaveAttribute('data-disabled');
	full.unmount();

	const screen = await render(CheckboxTestHost, { compact: true });
	const control = screen.getByRole('checkbox', { name: 'Select row' });
	const root = control.element().closest('[data-ui-checkbox]')!;

	await expect.element(control).toBeVisible();
	expect(root.querySelector('[data-ui-checkbox-label]')).toBeNull();
	expect(root.querySelector('[data-ui-checkbox-description]')).toBeNull();
	expectContract(root, 'checkbox');
});
