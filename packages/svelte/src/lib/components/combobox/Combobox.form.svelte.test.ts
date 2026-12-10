import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import ComboboxFieldHost from './ComboboxFieldHost.svelte';
import ComboboxTestHost from './ComboboxTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxTestHost>>>;

const form = () => document.querySelector<HTMLFormElement>('#combobox-form')!;
const submitted = () => [...new FormData(form()).entries()];
const input = () => document.querySelector<HTMLInputElement>('[data-ui-combobox-input]')!;
const combobox = (screen: Screen) => screen.getByRole('combobox', { name: 'Currency' });
// A programmatic click changes the host without taking focus from the combobox.
const press = (screen: Screen, name: string) =>
	(screen.getByRole('button', { name }).element() as HTMLButtonElement).click();

let errors: unknown[] = [];
const recordError = (event: ErrorEvent) => errors.push(event.error);

beforeEach(() => {
	errors = [];
	window.addEventListener('error', recordError);
});

afterEach(() => window.removeEventListener('error', recordError));

test('submits the selected value under its name and notifies the form', async () => {
	const onformchange = vi.fn();
	const screen = await render(ComboboxTestHost, { onformchange });

	expect(submitted()).toEqual([['currency', '']]);
	expect(input().form).toBe(form());

	await combobox(screen).click();
	await page.getByRole('option', { name: 'Euro' }).click();

	expect(submitted()).toEqual([['currency', 'eur']]);
	await vi.waitFor(() => expect(onformchange).toHaveBeenCalledWith('eur'));
});

test('requires a selection and sends focus to the button when the form blocks submit', async () => {
	const screen = await render(ComboboxTestHost, { required: true });
	const trigger = combobox(screen);

	await expect.element(trigger).toHaveAttribute('aria-required', 'true');
	expect(input().checkValidity()).toBe(false);

	form().requestSubmit();
	await vi.waitFor(() => expect(document.activeElement).toBe(trigger.element()));

	await trigger.click();
	await page.getByRole('option', { name: 'US dollar' }).click();
	expect(input().checkValidity()).toBe(true);
});

test('restores the initial bound value after a native form reset', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxTestHost, { initial: 'usd', onvaluechange });

	await combobox(screen).click();
	await page.getByRole('option', { name: 'Euro' }).click();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
	await expect.element(combobox(screen)).toHaveTextContent('US dollar');
	expect(onvaluechange).toHaveBeenCalledOnce();
});

test('clears the value after a reset when nothing was selected', async () => {
	const screen = await render(ComboboxTestHost);

	await combobox(screen).click();
	await page.getByRole('option', { name: 'Euro' }).click();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	await expect.element(combobox(screen)).toHaveTextContent('Choose a currency');
});

test('restores an uncontrolled defaultValue after a native form reset', async () => {
	const screen = await render(ComboboxTestHost, { mode: 'default', initial: 'nok' });

	await expect.element(combobox(screen)).toHaveTextContent('Norwegian krone');
	await combobox(screen).click();
	await page.getByRole('option', { name: 'Euro' }).click();
	expect(submitted()).toEqual([['currency', 'eur']]);

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(combobox(screen)).toHaveTextContent('Norwegian krone');
	expect(submitted()).toEqual([['currency', 'nok']]);
});

test('follows a value and options set by the parent', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'sek' });
	const trigger = combobox(screen);

	press(screen, 'Set dollar');
	await expect.element(trigger).toHaveTextContent('US dollar');
	expect(input().value).toBe('usd');

	(trigger.element() as HTMLElement).focus();
	await userEvent.keyboard('{Home}{ArrowDown}');
	expect(trigger.element().getAttribute('aria-activedescendant')).toMatch(/-option-1$/);

	press(screen, 'Disable euro');
	await expect.element(page.getByRole('option', { name: 'Euro' })).toHaveAttribute('data-disabled');
	await expect.element(trigger).not.toHaveAttribute('aria-activedescendant');

	await userEvent.keyboard('{ArrowDown}');
	await expect
		.element(page.getByRole('option', { name: 'Swedish krona' }))
		.toHaveAttribute('data-active');
});

test('opens from a bound open and closes when disabled', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'sek' });
	const trigger = combobox(screen);
	const root = trigger.element().closest('[data-ui-combobox]')!;

	press(screen, 'Open externally');
	await expect.element(page.getByRole('listbox')).toBeVisible();
	expect(root).toHaveAttribute('data-open');

	press(screen, 'Toggle disabled');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
	await expect.element(trigger).toBeDisabled();
	expect(root).toHaveAttribute('data-disabled');
	expect(input().disabled).toBe(true);
	expect(submitted()).toEqual([]);
});

test('mounts with a bound undefined value and open', async () => {
	const screen = await render(ComboboxTestHost);

	await expect.element(combobox(screen)).toHaveAttribute('aria-expanded', 'false');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
});

test('stays stable while many options change under an open listbox', async () => {
	const consoleError = vi.spyOn(console, 'error');
	const consoleWarn = vi.spyOn(console, 'warn');
	const screen = await render(ComboboxTestHost, { count: 500 });
	const trigger = combobox(screen);

	(trigger.element() as HTMLElement).focus();
	await userEvent.keyboard('{End}');
	await expect
		.element(page.getByRole('option', { name: 'Generated 0.499' }))
		.toHaveAttribute('data-active');

	for (let round = 1; round <= 5; round += 1) {
		screen.component.regenerate();
		await userEvent.keyboard('{ArrowUp}');
		await expect
			.element(page.getByRole('option', { name: `Generated ${round}.0` }))
			.toBeInTheDocument();
	}

	// The option objects are rebuilt with the same values, so the active option stays the same.
	await screen.rerender({ count: 800 });
	await expect
		.element(page.getByRole('option', { name: 'Generated 5.499' }))
		.toHaveAttribute('data-active');
	await userEvent.keyboard('{End}');
	await expect
		.element(page.getByRole('option', { name: 'Generated 5.799' }))
		.toHaveAttribute('data-active');

	await screen.rerender({ count: 20 });
	expect(page.getByRole('option').elements()).toHaveLength(26);
	await userEvent.keyboard('{ArrowUp}{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('generated-5-19');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	expect(errors).toEqual([]);
	expect(consoleError).not.toHaveBeenCalled();
	expect(consoleWarn).not.toHaveBeenCalled();
});

test('works as the control of a Field', async () => {
	const screen = await render(ComboboxFieldHost);
	const trigger = screen.getByRole('combobox', { name: 'Currency' });

	await expect.element(trigger).toHaveAttribute('aria-invalid', 'true');
	await expect.element(trigger).toHaveAttribute('aria-required', 'true');
	await expect
		.element(trigger)
		.toHaveAccessibleDescription('Used for statements. Choose a currency.');
	expect(input().required).toBe(true);

	await trigger.click();
	await expect.element(page.getByRole('listbox', { name: 'Currency' })).toBeVisible();
});
