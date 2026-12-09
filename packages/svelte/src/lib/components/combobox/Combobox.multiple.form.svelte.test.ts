import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ComboboxMultipleHost from './ComboboxMultipleHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxMultipleHost>>>;

const form = () => document.querySelector<HTMLFormElement>('#combobox-form')!;
const submitted = () => [...new FormData(form()).entries()];
const inputs = () => [...document.querySelectorAll<HTMLInputElement>('[data-ui-combobox-input]')];
const combobox = (screen: Screen) => screen.getByRole('combobox', { name: 'Currencies' });
const option = (name: string) => page.getByRole('option', { name, exact: true });
const press = (screen: Screen, name: string) =>
	(screen.getByRole('button', { name }).element() as HTMLButtonElement).click();

test('submits every value under the name, and nothing while empty', async () => {
	const onformchange = vi.fn();
	const screen = await render(ComboboxMultipleHost, { onformchange });

	expect(submitted()).toEqual([]);
	expect(inputs()).toHaveLength(1);
	expect(inputs()[0].form).toBe(form());

	await combobox(screen).click();
	await option('Euro').click();
	await option('Swedish krona').click();

	expect(submitted()).toEqual([
		['currencies', 'eur'],
		['currencies', 'sek']
	]);
	expect(inputs().every((input) => input.form === form())).toBe(true);
	await vi.waitFor(() => expect(onformchange).toHaveBeenCalledTimes(2));

	await option('Euro').click();
	expect(submitted()).toEqual([['currencies', 'sek']]);
});

test('a submitted form receives the values', async () => {
	const onsubmit = vi.fn();
	const screen = await render(ComboboxMultipleHost, { initial: ['usd', 'nzd'], onsubmit });

	await screen.getByRole('button', { name: 'Submit' }).click();

	expect(onsubmit).toHaveBeenCalledWith([
		['currencies', 'usd'],
		['currencies', 'nzd']
	]);
});

test('a value without an option is still submitted', async () => {
	await render(ComboboxMultipleHost, { initial: ['sek', 'inr'] });

	expect(submitted()).toEqual([
		['currencies', 'sek'],
		['currencies', 'inr']
	]);
});

test('reset restores the array that mounted', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, {
		initial: ['usd', 'sek'],
		removable: true,
		onvaluechange
	});

	await combobox(screen).click();
	await option('Euro').click();
	await option('US dollar').click();
	await screen.getByRole('button', { name: 'Remove Swedish krona' }).click();
	expect(submitted()).toEqual([['currencies', 'eur']]);

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd,sek');
	expect(submitted()).toEqual([
		['currencies', 'usd'],
		['currencies', 'sek']
	]);
	expect(onvaluechange).toHaveBeenCalledTimes(3);
});

test('reset empties values added after mounting empty, and restores a default value', async () => {
	const screen = await render(ComboboxMultipleHost);

	press(screen, 'Set two');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd,sek');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	expect(submitted()).toEqual([]);
	screen.unmount();

	const defaults = await render(ComboboxMultipleHost, { mode: 'default', initial: ['eur'] });
	await combobox(defaults).click();
	await option('Swedish krona').click();
	press(defaults, 'Reset');

	await vi.waitFor(() => expect(submitted()).toEqual([['currencies', 'eur']]));
});

test('required means at least one value, and a blocked submit focuses the combobox', async () => {
	const onsubmit = vi.fn();
	const screen = await render(ComboboxMultipleHost, { required: true, onsubmit });
	const trigger = combobox(screen);

	await expect.element(trigger).toHaveAttribute('aria-required', 'true');
	expect(inputs()[0].checkValidity()).toBe(false);

	form().requestSubmit();
	await vi.waitFor(() => expect(document.activeElement).toBe(trigger.element()));
	expect(onsubmit).not.toHaveBeenCalled();

	await trigger.click();
	await option('US dollar').click();
	expect(inputs().every((input) => input.checkValidity())).toBe(true);
	form().requestSubmit();
	expect(onsubmit).toHaveBeenCalledWith([['currencies', 'usd']]);
});

test('a disabled multiple combobox submits nothing', async () => {
	const screen = await render(ComboboxMultipleHost, { initial: ['sek', 'eur'] });

	press(screen, 'Toggle disabled');

	await expect.element(combobox(screen)).toBeDisabled();
	expect(submitted()).toEqual([]);
});

test('works as the control of a Field', async () => {
	const { default: Host } = await import('./ComboboxMultipleFieldHost.svelte');
	const screen = await render(Host);
	const control = screen.getByRole('combobox', { name: 'Currencies' });

	await expect.element(control).toHaveAttribute('aria-invalid', 'true');
	await expect.element(control).toHaveAttribute('aria-required', 'true');
	await expect
		.element(control)
		.toHaveAccessibleDescription('Used for statements. Choose a currency.');
	expect(inputs()[0].required).toBe(true);

	await control.fill('eu');
	await expect.element(page.getByRole('listbox', { name: 'Currencies' })).toBeVisible();
	await option('Euro').click();
	await expect.element(page.getByRole('button', { name: 'Remove Euro' })).toBeVisible();
	expect(inputs()[0].checkValidity()).toBe(true);
});
