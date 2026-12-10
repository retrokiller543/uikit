import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ComboboxEditableHost from './ComboboxEditableHost.svelte';
import ComboboxEditableOutsideHost from './ComboboxEditableOutsideHost.svelte';

const form = () => document.querySelector<HTMLFormElement>('#combobox-form')!;
const submitted = () => [...new FormData(form()).entries()];
const hidden = () => document.querySelector<HTMLInputElement>('[data-ui-combobox-input]')!;

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxEditableHost>>>;
const field = (screen: Screen) => screen.getByRole('combobox', { name: 'Currency' });
const text = (screen: Screen) => field(screen).element() as HTMLInputElement;

test('submits the selected value, not the typed text, and notifies the form', async () => {
	const onformchange = vi.fn();
	const screen = await render(ComboboxEditableHost, { onformchange });

	expect(submitted()).toEqual([['currency', '']]);
	expect(hidden().form).toBe(form());
	expect(text(screen).hasAttribute('name')).toBe(false);

	await field(screen).fill('eu');
	expect(submitted()).toEqual([['currency', '']]);

	await page.getByRole('option', { name: 'Euro' }).click();

	expect(submitted()).toEqual([['currency', 'eur']]);
	await vi.waitFor(() => expect(onformchange).toHaveBeenCalledWith('eur'));
});

test('requires a value and sends focus to the text field when the form blocks submit', async () => {
	const screen = await render(ComboboxEditableHost, { required: true });

	await expect.element(field(screen)).toHaveAttribute('aria-required', 'true');
	expect(hidden().checkValidity()).toBe(false);

	form().requestSubmit();
	await vi.waitFor(() => expect(document.activeElement).toBe(text(screen)));

	await field(screen).fill('us');
	await page.getByRole('option', { name: 'US dollar' }).click();
	expect(hidden().checkValidity()).toBe(true);
});

test('reset restores the value and the text that mounted', async () => {
	const screen = await render(ComboboxEditableHost, { initial: 'usd' });

	await field(screen).fill('eu');
	await page.getByRole('option', { name: 'Euro' }).click();
	await field(screen).fill('half typed');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
	await vi.waitFor(() => expect(text(screen).value).toBe('US dollar'));
	expect(submitted()).toEqual([['currency', 'usd']]);
});

test('reset clears a custom value that was typed after mounting empty', async () => {
	const screen = await render(ComboboxEditableHost, { custom: true });

	await field(screen).fill('Rupee');
	text(screen).blur();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('Rupee');
	expect(submitted()).toEqual([['currency', 'Rupee']]);

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	await vi.waitFor(() => expect(text(screen).value).toBe(''));
	expect(submitted()).toEqual([['currency', '']]);
});

test('a disabled editable combobox submits nothing', async () => {
	const screen = await render(ComboboxEditableHost, { initial: 'eur' });

	(screen.getByRole('button', { name: 'Toggle disabled' }).element() as HTMLButtonElement).click();

	await expect.element(field(screen)).toBeDisabled();
	expect(submitted()).toEqual([]);
});

test('the form attribute puts the text field in a form it is not inside', async () => {
	await render(ComboboxEditableOutsideHost);
	const input = document.querySelector<HTMLInputElement>('#outside')!;
	const target = document.querySelector<HTMLFormElement>('#outside-form')!;

	expect(input.form).toBe(target);
	expect(input.hasAttribute('name')).toBe(false);
	expect(document.querySelector<HTMLInputElement>('[data-ui-combobox-input]')!.form).toBe(target);
});
