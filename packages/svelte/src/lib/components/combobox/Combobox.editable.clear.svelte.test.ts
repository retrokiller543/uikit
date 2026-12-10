import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import ComboboxEditableHost from './ComboboxEditableHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxEditableHost>>>;
const field = (screen: Screen) => screen.getByRole('combobox', { name: 'Currency' });
const text = (screen: Screen) => field(screen).element() as HTMLInputElement;

test('the second Escape reports the clear once, and not as a value change', async () => {
	const onclear = vi.fn();
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxEditableHost, { initial: 'eur', onclear, onvaluechange });
	text(screen).focus();

	await userEvent.keyboard('{ArrowDown}{Escape}');
	expect(onclear).not.toHaveBeenCalled();

	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	expect(onclear).toHaveBeenCalledExactlyOnceWith({
		previousValue: 'eur',
		previousOption: { value: 'eur', label: 'Euro' },
		source: 'escape'
	});
	expect(onvaluechange).not.toHaveBeenCalled();

	await userEvent.keyboard('{Escape}');
	expect(onclear).toHaveBeenCalledOnce();
});

test('Escape with no value does not report a clear', async () => {
	const onclear = vi.fn();
	const screen = await render(ComboboxEditableHost, { onclear });

	await field(screen).fill('zz');
	await userEvent.keyboard('{Escape}{Escape}');

	expect(text(screen).value).toBe('');
	expect(onclear).not.toHaveBeenCalled();
});

test('Tab or blur on emptied text reverts to the value and reports no clear', async () => {
	const onclear = vi.fn();
	const screen = await render(ComboboxEditableHost, { initial: 'eur', onclear });

	await field(screen).fill('');
	await userEvent.tab();
	expect(text(screen).value).toBe('Euro');

	await field(screen).fill('');
	text(screen).blur();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(text(screen).value).toBe('Euro');
	expect(onclear).not.toHaveBeenCalled();
});

test('a form reset and a parent changing the value report no clear', async () => {
	const onclear = vi.fn();
	const screen = await render(ComboboxEditableHost, { onclear });

	await screen.getByRole('button', { name: 'Set dollar' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
	await screen.getByRole('button', { name: 'Reset' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');

	expect(onclear).not.toHaveBeenCalled();
});
