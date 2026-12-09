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

test('announces issues that appear after mount and clears the wiring when valid again', async () => {
	const screen = await render(FieldTestHost, { mode: 'toggle' });
	const input = screen.getByRole('textbox', { name: 'Account name' });
	const element = input.element();
	const region = element.closest('[data-ui-field]')!.querySelector('[data-ui-field-errors]')!;

	expect(region).toHaveAttribute('aria-live', 'polite');
	expect(region).toBeEmptyDOMElement();
	expect(element).not.toHaveAttribute('aria-invalid');

	await screen.getByRole('button', { name: 'Toggle' }).click();

	await expect.element(input).toHaveAttribute('aria-invalid', 'true');
	expect(element).toHaveAttribute('aria-errormessage', region.id);
	expect(element.getAttribute('aria-describedby')).toBe(region.id);
	expect(region).toHaveTextContent('Required.');

	await screen.getByRole('button', { name: 'Toggle' }).click();

	await expect.element(input).not.toHaveAttribute('aria-invalid');
	expect(element).not.toHaveAttribute('aria-errormessage');
	expect(element).not.toHaveAttribute('aria-describedby');
	expect(region).toBeEmptyDOMElement();
});

test('updates bound Input values after a native form reset', async () => {
	const screen = await render(FieldTestHost, { mode: 'reset' });
	const name = screen.getByRole('textbox', { name: 'Name' });

	await name.fill('Savings');
	await screen.getByRole('checkbox', { name: 'Agree' }).click();
	await expect.element(screen.getByTestId('reset-state')).toHaveTextContent('Savings:true');

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(name).toHaveValue('');
	await expect.element(screen.getByTestId('reset-state')).toHaveTextContent(':false');
});

test('wires a Select as the control of a Field', async () => {
	const screen = await render(FieldTestHost, { mode: 'select' });
	const select = screen.getByRole('combobox', { name: 'Account name' });
	const element = select.element();
	const describedBy = element.getAttribute('aria-describedby')?.split(' ') ?? [];

	await expect.element(select).toHaveAttribute('aria-invalid', 'true');
	await expect.element(select).toHaveAttribute('data-ui-select');
	expect(element.id).not.toBe('');
	expect(describedBy).toContain(element.getAttribute('aria-errormessage'));
	expect(describedBy.map((id) => document.getElementById(id)?.textContent).join(' ')).toContain(
		'Shown on statements.'
	);
});
