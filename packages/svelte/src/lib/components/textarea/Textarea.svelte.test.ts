import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import TextareaTestHost from './TextareaTestHost.svelte';

test('forwards native textarea attributes, classes, attachments, and form behavior', async () => {
	const screen = await render(TextareaTestHost);
	const textarea = screen.getByRole('textbox', { name: 'Notes' });

	expect(textarea.element().tagName).toBe('TEXTAREA');
	await expect.element(textarea).toHaveAttribute('data-ui-textarea');
	await expect.element(textarea).toHaveAttribute('data-textarea-attachment', 'true');
	await expect.element(textarea).toHaveAttribute('name', 'notes');
	await expect.element(textarea).toHaveAttribute('rows', '4');
	await expect.element(textarea).toHaveAttribute('placeholder', 'Add reconciliation notes');
	await expect.element(textarea).toHaveClass('custom-textarea');
	await expect.element(textarea).toHaveValue('Opening balance');
	expect(new FormData(textarea.element().closest('form')!).get('notes')).toBe('Opening balance');
	expectContract(textarea.element(), 'textarea', { ignore: ['data-textarea-attachment'] });
});

test('updates bind:value while forwarding the caller input handler', async () => {
	const oninput = vi.fn();
	const screen = await render(TextareaTestHost, { oninput });
	const textarea = screen.getByRole('textbox', { name: 'Notes' });

	await textarea.fill('Reviewed against the bank statement.');

	await expect
		.element(screen.getByTestId('textarea-value'))
		.toHaveTextContent('Reviewed against the bank statement.');
	expect(oninput).toHaveBeenLastCalledWith(
		'Reviewed against the bank statement.',
		'Reviewed against the bank statement.'
	);
	expect(new FormData(textarea.element().closest('form')!).get('notes')).toBe(
		'Reviewed against the bank statement.'
	);
});

test('updates the textarea when the bound value changes', async () => {
	const screen = await render(TextareaTestHost);
	const textarea = screen.getByRole('textbox', { name: 'Notes' });

	await screen.getByRole('button', { name: 'Set value' }).click();

	await expect.element(textarea).toHaveValue('Programmatic note');
	await expect.element(screen.getByTestId('textarea-value')).toHaveTextContent('Programmatic note');
});

test('uses defaultValue when value is unbound', async () => {
	const screen = await render(TextareaTestHost, {
		bound: false,
		defaultValue: 'Unreconciled transaction'
	});
	const textarea = screen.getByRole('textbox', { name: 'Notes' });
	const element = textarea.element() as HTMLTextAreaElement;

	await expect.element(textarea).toHaveValue('Unreconciled transaction');
	expect(element.defaultValue).toBe('Unreconciled transaction');
	expect(new FormData(element.closest('form')!).get('notes')).toBe('Unreconciled transaction');

	await textarea.fill('Edited unbound note');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(textarea).toHaveValue('Unreconciled transaction');
});

test('synchronizes the DOM and bound value after a native form reset', async () => {
	const screen = await render(TextareaTestHost, { defaultValue: 'Reset note' });
	const textarea = screen.getByRole('textbox', { name: 'Notes' });

	await expect.element(textarea).toHaveValue('Opening balance');

	await textarea.fill('Edited note');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(textarea).toHaveValue('Reset note');
	await expect.element(screen.getByTestId('textarea-value')).toHaveTextContent('Reset note');
});

test('forwards the native disabled state', async () => {
	const screen = await render(TextareaTestHost, { disabled: true });
	const textarea = screen.getByRole('textbox', { name: 'Notes' });

	await expect.element(textarea).toBeDisabled();
});

test('forwards the native readonly state', async () => {
	const screen = await render(TextareaTestHost, { readonly: true });
	const textarea = screen.getByRole('textbox', { name: 'Notes' });

	await expect.element(textarea).toHaveAttribute('readonly');
});
