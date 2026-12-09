import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import ComboboxEditableHost from './ComboboxEditableHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxEditableHost>>>;
const field = (screen: Screen) => screen.getByRole('combobox', { name: 'Currency' });
const text = (screen: Screen) => field(screen).element() as HTMLInputElement;

test('Enter on a closed, untouched custom field keeps the value', async () => {
	const oncustomchange = vi.fn();
	const screen = await render(ComboboxEditableHost, {
		custom: true,
		initial: 'Rupee',
		oncustomchange
	});

	text(screen).focus();
	await userEvent.keyboard('{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('Rupee');
	expect(text(screen).value).toBe('Rupee');
	expect(oncustomchange).not.toHaveBeenCalled();
});

test('Enter on a closed custom field after a pointer selection keeps the chosen option', async () => {
	const screen = await render(ComboboxEditableHost, { custom: true });

	await field(screen).fill('eu');
	await page.getByRole('option', { name: 'Euro' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');

	text(screen).focus();
	await userEvent.keyboard('{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(text(screen).value).toBe('Euro');
});
