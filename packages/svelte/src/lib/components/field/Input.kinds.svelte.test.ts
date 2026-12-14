import type { ComponentProps } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { press } from '../../test/press.js';
import InputKindsHost from './InputKindsHost.svelte';

async function renderKind(props: ComponentProps<typeof InputKindsHost>, role: string) {
	const screen = await render(InputKindsHost, props);
	const input = screen.getByRole(role, { name: 'Field' });

	await input.click();

	return { screen, input, value: screen.getByTestId('value') };
}

test('a numeric string from the source keeps what is typed', async () => {
	const { input, value } = await renderKind({ type: 'number', asString: true }, 'spinbutton');

	await userEvent.keyboard('1.05{Backspace}6');

	await expect.element(input).toHaveValue(1.06);
	await expect.element(value).toHaveTextContent('1.06');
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

	await userEvent.keyboard('{Control>}a{/Control}9');
	await expect.element(value).toHaveTextContent('9');
	press(screen, 'Reset');

	await expect.element(input).toHaveValue(5);
	await expect.element(value).toHaveTextContent('5');
});
