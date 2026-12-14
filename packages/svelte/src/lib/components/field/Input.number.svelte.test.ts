import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import InputNumberHost from './InputNumberHost.svelte';

async function renderAmount() {
	const screen = await render(InputNumberHost);
	const input = screen.getByRole('spinbutton', { name: 'Amount' });

	await expect.element(input).toHaveValue(7);
	await input.click();

	return { screen, input, value: screen.getByTestId('value') };
}

async function typeOver(text: string) {
	await userEvent.keyboard('{Control>}a{/Control}');
	await userEvent.keyboard(text);
}

function press(screen: Awaited<ReturnType<typeof renderAmount>>['screen'], name: string) {
	(screen.getByRole('button', { name }).element() as HTMLElement).click();
}

test.each([
	['-5', -5],
	['-0.25', -0.25],
	['1.5', 1.5]
])('typing %s over an existing value keeps every key', async (text, expected) => {
	const { input, value } = await renderAmount();

	await typeOver(text);

	await expect.element(input).toHaveValue(expected);
	await expect.element(value).toHaveTextContent(String(expected));
});

test('a lone minus stays in the field while the bound value is undefined', async () => {
	const { input, value } = await renderAmount();

	await typeOver('-');

	await expect.element(value).toHaveTextContent('undefined');
	expect((input.element() as HTMLInputElement).validity.badInput).toBe(true);
});

test('a value set from outside shows, also over a lone minus', async () => {
	const { screen, input } = await renderAmount();

	await typeOver('-');
	press(screen, 'Set three');

	await expect.element(input).toHaveValue(3);
});

test('a value cleared from outside empties the field, after a lone minus was replaced', async () => {
	const { screen, input } = await renderAmount();

	press(screen, 'Clear');
	await expect.element(input).toHaveValue(null);

	press(screen, 'Set three');
	await expect.element(input).toHaveValue(3);
	await typeOver('-');
	press(screen, 'Set three');
	await expect.element(input).toHaveValue(3);
	press(screen, 'Clear');

	await expect.element(input).toHaveValue(null);
	expect((input.element() as HTMLInputElement).validity.badInput).toBe(false);
});

test('a zero set from outside shows after the user emptied the field', async () => {
	const { screen, input, value } = await renderAmount();

	await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
	await expect.element(value).toHaveTextContent('undefined');
	press(screen, 'Set zero');

	await expect.element(input).toHaveValue(0);
});
