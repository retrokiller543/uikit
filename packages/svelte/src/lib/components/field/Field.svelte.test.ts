import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import FieldTestHost from './FieldTestHost.svelte';

test('associates the label and the description with the input', async () => {
	const screen = await render(FieldTestHost);
	const input = screen.getByRole('textbox', { name: 'Account name' });
	const element = input.element();
	const descriptionId = element.getAttribute('aria-describedby');

	await expect.element(input).toHaveAttribute('name', 'name');
	await expect.element(input).toHaveClass('custom-input');
	await expect.element(input).toHaveAttribute('data-ui-input');
	expect(element.id).not.toBe('');
	expect(descriptionId).not.toBeNull();
	expect(document.getElementById(descriptionId!)).toHaveTextContent('Shown on statements.');
	expect(element).not.toHaveAttribute('aria-invalid');
	expect(element).not.toHaveAttribute('aria-errormessage');
	expectContract(element.closest('[data-ui-field]')!, 'field');
});

test('renders manual form-action issues only when present', async () => {
	const screen = await render(FieldTestHost, {
		mode: 'manual',
		issues: [{ message: 'Enter an account name.' }]
	});
	const input = screen.getByRole('textbox', { name: 'Account name' });
	const errorId = input.element().getAttribute('aria-errormessage');
	const describedBy = input.element().getAttribute('aria-describedby')?.split(' ') ?? [];
	const field = input.element().closest('[data-ui-field]')!;

	await expect.element(input).toHaveAttribute('aria-invalid', 'true');
	expect(errorId).not.toBeNull();
	expect(describedBy).toContain(errorId);
	expect(document.getElementById(errorId!)).toHaveTextContent('Enter an account name.');
	expect(field).toHaveAttribute('data-invalid');
	expectContract(field, 'field');
});

test('reads issues through the remote-field-compatible interface', async () => {
	const screen = await render(FieldTestHost, {
		mode: 'remote',
		description: false,
		issues: [{ message: 'Use at most 80 characters.', path: ['name'] }]
	});
	const input = screen.getByRole('textbox', { name: 'Account name' });
	const errorId = input.element().getAttribute('aria-errormessage');

	await expect.element(input).toHaveAttribute('aria-describedby', errorId!);
	expect(document.getElementById(errorId!)).toHaveTextContent('Use at most 80 characters.');
});

test('propagates required and disabled semantics to the control', async () => {
	const screen = await render(FieldTestHost, { required: true, disabled: true });
	const input = screen.getByRole('textbox', { name: 'Account name' });
	const field = input.element().closest('[data-ui-field]')!;

	await expect.element(input).toBeRequired();
	await expect.element(input).toBeDisabled();
	expect(field).toHaveAttribute('data-required', 'true');
	expect(field).toHaveAttribute('data-disabled', 'true');
	expectContract(field, 'field');
});

test('preserves bind:value for manually managed forms', async () => {
	const oninput = vi.fn();
	const screen = await render(FieldTestHost, { oninput });
	const input = screen.getByRole('textbox', { name: 'Account name' });

	await input.fill('Savings account');

	expect(oninput).toHaveBeenLastCalledWith('Savings account');
});

test('binds checked, files and numbers on an Input', async () => {
	const screen = await render(FieldTestHost, { mode: 'types' });

	await screen.getByRole('checkbox', { name: 'Agree' }).click();
	await screen.getByRole('spinbutton', { name: 'Amount' }).fill('42');

	await expect.element(screen.getByTestId('types-state')).toHaveTextContent('true:42:number');
	expectContract(screen.getByRole('spinbutton', { name: 'Amount' }).element(), 'input');
});
