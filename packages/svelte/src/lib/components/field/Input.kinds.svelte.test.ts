import type { ComponentProps } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { press } from '../../test/press.js';
import { typeOver } from '../../test/typeOver.js';
import InputKindsHost from './InputKindsHost.svelte';

async function renderKind(props: ComponentProps<typeof InputKindsHost>, role: string) {
	const screen = await render(InputKindsHost, props);
	const input = screen.getByRole(role, { name: 'Field' });

	await input.click();

	return { screen, input, value: screen.getByTestId('value') };
}

test.each([
	['a numeric string from the source', { asString: true }],
	['a rounding function binding', { round: true }]
])('%s keeps what is typed and is never given a string', async (_name, host) => {
	const received: unknown[] = [];
	const { input, value } = await renderKind({ type: 'number', received, ...host }, 'spinbutton');

	await userEvent.keyboard('1.05{Backspace}6');

	await expect.element(input).toHaveValue(1.06);
	await expect.element(value).toHaveTextContent('1.06');
	expect(received.length).toBeGreaterThan(0);
	expect(received).not.toContain('string');
});

test('a rounding function binding that keeps the bound value replaces the typed number', async () => {
	const { input, value } = await renderKind({ type: 'number', round: true }, 'spinbutton');

	await userEvent.keyboard('1.064');

	await expect.element(input).toHaveValue(1.06);
	await expect.element(value).toHaveTextContent('1.06');
});

test('a binding that turns undefined into 0 keeps a lone minus sign in a number field', async () => {
	const { input } = await renderKind({ type: 'number', zeroed: true }, 'spinbutton');

	await userEvent.keyboard('-');

	expect((input.element() as HTMLInputElement).validity.badInput).toBe(true);
});

test('a number field shows an outside value after a cleared edit, even one equal to the settled 0', async () => {
	const { screen, input } = await renderKind({ type: 'number', zeroed: true }, 'spinbutton');

	await userEvent.keyboard('5{Backspace}');
	press(screen, 'Set four');
	await expect.element(input).toHaveValue(4);
	press(screen, 'Set zero');

	await expect.element(input).toHaveValue(0);
});

test('a text input shows a number set from outside after the user typed spaces', async () => {
	const { screen, input } = await renderKind({ type: 'text' }, 'textbox');

	await userEvent.keyboard('  ');
	press(screen, 'Set zero');

	await expect.element(input).toHaveValue('0');
});

test('a text input is emptied when the value is set to undefined after typing', async () => {
	const { screen, input } = await renderKind({ type: 'text' }, 'textbox');

	await userEvent.keyboard('abc');
	await expect.element(input).toHaveValue('abc');
	press(screen, 'Clear');

	await expect.element(input).toHaveValue('');
});

test('a range input binds a number and shows a value set from outside', async () => {
	const { screen, input, value } = await renderKind({ type: 'range' }, 'slider');

	await userEvent.keyboard('{ArrowRight}');
	await expect.element(value).toHaveTextContent('51');
	await expect.element(screen.getByTestId('kind')).toHaveTextContent('number');
	press(screen, 'Set four');

	await expect.element(input).toHaveValue('4');
});

test('a native form reset of a number input agrees with the bound value', async () => {
	const { screen, input, value } = await renderKind(
		{ type: 'number', defaultValue: 5 },
		'spinbutton'
	);

	await typeOver('9');
	await expect.element(value).toHaveTextContent('9');
	press(screen, 'Reset');

	await expect.element(input).toHaveValue(5);
	await expect.element(value).toHaveTextContent('5');
});

test('text typed after the type changes from number to text is kept', async () => {
	const { screen, value } = await renderKind({ type: 'number', zeroed: true }, 'spinbutton');
	const text = screen.getByRole('textbox', { name: 'Field' });

	await userEvent.keyboard('12');
	await expect.element(value).toHaveTextContent('12');
	press(screen, 'Make text');
	await text.click();
	await typeOver('012');

	await expect.element(text).toHaveValue('012');
	await expect.element(value).toHaveTextContent('012');
});
