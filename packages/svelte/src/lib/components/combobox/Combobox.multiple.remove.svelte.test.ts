import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import ComboboxMultipleHost from './ComboboxMultipleHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxMultipleHost>>>;

const combobox = (screen: Screen) => screen.getByRole('combobox', { name: 'Currencies' });
const text = (screen: Screen) => combobox(screen).element() as HTMLInputElement;
const listbox = () => page.getByRole('listbox', { name: 'Currencies' });
const labels = () =>
	page
		.getByRole('option')
		.elements()
		.map((option) => option.textContent?.trim());
const remove = (name: string) => page.getByRole('button', { name: `Remove ${name}` });

test('a remove button removes its value by pointer and focuses the next one', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, {
		initial: ['sek', 'eur', 'usd'],
		removable: true,
		onvaluechange
	});

	await remove('Euro').click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek,usd');
	await expect.element(combobox(screen)).toHaveAttribute('aria-expanded', 'false');
	await expect.element(remove('US dollar')).toHaveFocus();
	expect(onvaluechange).toHaveBeenCalledExactlyOnceWith({
		value: ['sek', 'usd'],
		previousValue: ['sek', 'eur', 'usd'],
		option: expect.objectContaining({ value: 'eur' }),
		selected: false,
		source: 'pointer'
	});
});

test('a remove button works from the keyboard and the last one returns focus to the combobox', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, {
		initial: ['sek', 'eur'],
		removable: true,
		onvaluechange
	});

	(remove('Euro').element() as HTMLElement).focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(remove('Swedish krona')).toHaveFocus();
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: ['sek'], source: 'keyboard' })
	);

	await userEvent.keyboard(' ');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('empty');
	await expect.element(combobox(screen)).toHaveFocus();
	expect(document.querySelector('[data-ui-combobox-selected]')).toBeNull();
});

test('values are not removable unless removable is set, nor when their option is disabled', async () => {
	const screen = await render(ComboboxMultipleHost, { initial: ['sek', 'gbp'] });

	await expect.element(remove('Swedish krona')).not.toBeInTheDocument();
	screen.unmount();

	await render(ComboboxMultipleHost, { initial: ['sek', 'gbp'], removable: true });
	await expect.element(remove('Swedish krona')).toBeVisible();
	await expect.element(remove('Pound')).not.toBeInTheDocument();
	expect(document.querySelector('[data-ui-combobox-tag][data-disabled]')).toHaveTextContent(
		'Pound'
	);
});

test('searchable: typing filters, Enter adds the active option and empties the text', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, { mode: 'editable', onvaluechange });
	const root = text(screen).closest('[data-ui-combobox]')!;

	expect(text(screen).localName).toBe('input');
	await combobox(screen).fill('dollar');
	expect(labels()).toEqual(['US dollar', 'New Zealand dollar']);
	await expect.element(listbox()).toHaveAttribute('aria-multiselectable', 'true');

	await userEvent.keyboard('{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
	expect(text(screen).value).toBe('');
	await expect.element(listbox()).toBeVisible();
	expect(labels()).toHaveLength(5);
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: ['usd'], selected: true, source: 'keyboard' })
	);

	await combobox(screen).fill('kiwi');
	await page.getByRole('option', { name: 'New Zealand dollar' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd,nzd');
	expect(text(screen).value).toBe('');
	expect(document.activeElement).toBe(text(screen));
	expectContract(root, 'combobox', { with: ['floating'] });
});

test('searchable: Escape closes, then empties the text, and never clears the values', async () => {
	const screen = await render(ComboboxMultipleHost, { mode: 'editable', initial: ['eur'] });

	await combobox(screen).fill('us');
	await userEvent.keyboard('{Escape}');
	await expect.element(listbox()).not.toBeInTheDocument();
	expect(text(screen).value).toBe('us');

	await userEvent.keyboard('{Escape}');
	expect(text(screen).value).toBe('');
	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');

	await combobox(screen).fill('sw');
	(document.activeElement as HTMLElement).blur();
	await vi.waitFor(() => expect(text(screen).value).toBe(''));
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
});

test('searchable: Tab after the arrow keys and blur on an exact label leave the values alone', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, {
		mode: 'editable',
		initial: ['eur'],
		onvaluechange
	});

	await combobox(screen).fill('eu');
	await userEvent.keyboard('{ArrowDown}');
	await userEvent.keyboard('{ArrowUp}');
	await userEvent.keyboard('{Tab}');
	await expect.element(listbox()).not.toBeInTheDocument();
	expect(text(screen).value).toBe('');

	await combobox(screen).fill('Euro');
	(document.activeElement as HTMLElement).blur();
	await vi.waitFor(() => expect(text(screen).value).toBe(''));
	await combobox(screen).fill('us dollar');
	(document.activeElement as HTMLElement).blur();
	await vi.waitFor(() => expect(text(screen).value).toBe(''));

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(onvaluechange).not.toHaveBeenCalled();
});

test('Backspace in the empty text field removes the last removable value', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, {
		mode: 'editable',
		initial: ['gbp', 'sek', 'eur'],
		removable: true,
		onvaluechange
	});
	text(screen).focus();

	await userEvent.keyboard('{Backspace}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('gbp,sek');
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: ['gbp', 'sek'], selected: false, source: 'keyboard' })
	);

	await userEvent.keyboard('e{Backspace}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('gbp,sek');
	expect(text(screen).value).toBe('');

	await userEvent.keyboard('{Backspace}{Backspace}');
	// Pound's option is disabled, so its value stays.
	await expect.element(screen.getByTestId('value')).toHaveTextContent('gbp');
	expect(onvaluechange).toHaveBeenCalledTimes(2);
});

test('Backspace leaves the values alone unless they are removable', async () => {
	const screen = await render(ComboboxMultipleHost, { mode: 'editable', initial: ['sek'] });
	text(screen).focus();

	await userEvent.keyboard('{Backspace}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');
});
