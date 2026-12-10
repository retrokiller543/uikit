import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { contracts, expectContract } from '../../test/contract.js';
import ComboboxEditableHost from './ComboboxEditableHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxEditableHost>>>;

const field = (screen: Screen) => screen.getByRole('combobox', { name: 'Currency' });
const text = (screen: Screen) => field(screen).element() as HTMLInputElement;
const labels = () =>
	page
		.getByRole('option')
		.elements()
		.map((option) => option.textContent?.trim());
const outside = () => (document.activeElement as HTMLElement).blur();

function activeLabel(control: Element): string | undefined {
	const id = control.getAttribute('aria-activedescendant');

	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
}

test('renders a named text field with list autocomplete and the contract', async () => {
	const screen = await render(ComboboxEditableHost);
	const control = field(screen);
	const root = text(screen).closest('[data-ui-combobox]')!;

	expect(text(screen).localName).toBe('input');
	await expect.element(control).toHaveAttribute('aria-autocomplete', 'list');
	await expect.element(control).toHaveAttribute('aria-expanded', 'false');
	await expect.element(control).toHaveAttribute('placeholder', 'Type a currency');
	expect(root).toHaveClass('custom-combobox');
	expect(root.querySelector('[data-ui-combobox-trigger]')).toBeNull();

	await control.fill('e');
	await expect.element(page.getByRole('listbox', { name: 'Currency' })).toBeVisible();
	expect(text(screen).getAttribute('aria-controls')).toBe(page.getByRole('listbox').element().id);
	expectContract(root, 'combobox', { with: ['floating'] });
	expect(contracts.combobox.parts).toHaveProperty('text');
});

test('typing opens and filters on label and keywords, and the first match is active', async () => {
	const screen = await render(ComboboxEditableHost);
	const control = field(screen);

	await control.fill('dollar');
	expect(labels()).toEqual(['US dollar', 'New Zealand dollar']);
	expect(activeLabel(text(screen))).toBe('US dollar');

	await control.fill('kiwi');
	expect(labels()).toEqual(['New Zealand dollar']);

	await control.fill('KRONOR');
	expect(labels()).toEqual(['Swedish krona']);

	await control.fill('zzz');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(control).toHaveAttribute('aria-expanded', 'false');
	await expect.element(control).not.toHaveAttribute('aria-activedescendant');
	// `open` is what was asked for; the listbox stays hidden with nothing to show.
	await expect.element(screen.getByTestId('open')).toHaveTextContent('open');

	await control.fill('eu');
	expect(labels()).toEqual(['Euro']);
});

test('a custom filter replaces the default match and receives the typed text', async () => {
	const filter = vi.fn((option: { label: string }, query: string) =>
		option.label.toLowerCase().startsWith(query.toLowerCase())
	);
	const screen = await render(ComboboxEditableHost, { filter });

	await field(screen).fill('new');

	expect(labels()).toEqual(['New Zealand dollar']);
	expect(filter).toHaveBeenCalledWith(expect.objectContaining({ value: 'nzd' }), 'new');

	await field(screen).fill('dollar');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
});

test('Enter selects the active option, closes and reports the keyboard', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxEditableHost, { onvaluechange });

	await field(screen).fill('us');
	await userEvent.keyboard('{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	expect(text(screen).value).toBe('US dollar');
	expect(document.activeElement).toBe(text(screen));
	expect(onvaluechange).toHaveBeenCalledExactlyOnceWith({
		value: 'usd',
		previousValue: undefined,
		option: expect.objectContaining({ value: 'usd' }),
		source: 'keyboard'
	});
});

test('Down and Up open and move, Alt+Down opens without moving, and options are chosen by pointer', async () => {
	const screen = await render(ComboboxEditableHost, { initial: 'usd' });
	text(screen).focus();

	await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
	await expect.element(page.getByRole('listbox')).toBeVisible();
	expect(labels()).toHaveLength(5);
	await expect.element(field(screen)).not.toHaveAttribute('aria-activedescendant');

	await userEvent.keyboard('{Escape}{ArrowDown}');
	expect(activeLabel(text(screen))).toBe('US dollar');

	await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowUp}');
	expect(activeLabel(text(screen))).toBe('Euro');
	expect(text(screen).value).toBe('US dollar');

	await page.getByRole('option', { name: 'New Zealand dollar' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('nzd');
	expect(text(screen).value).toBe('New Zealand dollar');
});

test('Home and End stay in the text', async () => {
	const screen = await render(ComboboxEditableHost);
	await field(screen).fill('dollar');
	const before = activeLabel(text(screen));

	await userEvent.keyboard('{Home}');
	expect(text(screen).selectionStart).toBe(0);
	await userEvent.keyboard('{End}');
	expect(text(screen).selectionStart).toBe(6);
	expect(activeLabel(text(screen))).toBe(before);
});

test('Escape with nothing to show closes the requested open state and keeps the text', async () => {
	const screen = await render(ComboboxEditableHost, { initial: 'eur' });

	await field(screen).fill('zzz');
	await expect.element(screen.getByTestId('open')).toHaveTextContent('open');
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
	expect(text(screen).value).toBe('zzz');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
});

test('the first Escape closes, the second clears the text and the value without onvaluechange', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxEditableHost, { initial: 'eur', onvaluechange });
	text(screen).focus();

	await userEvent.keyboard('{ArrowDown}');
	await expect.element(page.getByRole('listbox')).toBeVisible();

	await userEvent.keyboard('{Escape}');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	expect(text(screen).value).toBe('Euro');

	await userEvent.keyboard('{Escape}');
	expect(text(screen).value).toBe('');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	expect(onvaluechange).not.toHaveBeenCalled();
});

test('with allowCustomValue Escape reports the clear', async () => {
	const oncustomchange = vi.fn();
	const screen = await render(ComboboxEditableHost, {
		custom: true,
		initial: 'Rupee',
		oncustomchange
	});
	text(screen).focus();

	await userEvent.keyboard('{Escape}');

	expect(text(screen).value).toBe('');
	expect(oncustomchange).toHaveBeenCalledExactlyOnceWith({
		value: undefined,
		previousValue: 'Rupee',
		option: undefined,
		source: 'clear'
	});
});

test('text that is not an option reverts to the selected label on blur', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxEditableHost, { initial: 'eur', onvaluechange });

	await field(screen).fill('xyz');
	expect(text(screen).value).toBe('xyz');
	outside();

	await vi.waitFor(() => expect(text(screen).value).toBe('Euro'));
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(onvaluechange).not.toHaveBeenCalled();

	await field(screen).fill('us');
	await userEvent.keyboard('{Tab}');
	await vi.waitFor(() => expect(text(screen).value).toBe('Euro'));
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
});

test('Tab and blur commit the option whose label was typed, and revert anything else', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxEditableHost, { onvaluechange });

	await field(screen).fill(' euro ');
	await userEvent.keyboard('{Tab}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(text(screen).value).toBe('Euro');
	expect(onvaluechange).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({ value: 'eur', source: 'keyboard' })
	);

	await field(screen).fill('US DOLLAR');
	outside();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');

	// The first match is active, but only Enter takes it.
	await field(screen).fill('Eu');
	expect(activeLabel(text(screen))).toBe('Euro');
	await userEvent.keyboard('{Tab}');
	await vi.waitFor(() => expect(text(screen).value).toBe('US dollar'));
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
});

test('Tab commits the option the arrow keys moved to', async () => {
	const screen = await render(ComboboxEditableHost);

	await field(screen).fill('dollar');
	await userEvent.keyboard('{ArrowDown}{Tab}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('nzd');
	expect(text(screen).value).toBe('New Zealand dollar');
});

test('input method composition leaves the value and the open state alone', async () => {
	const screen = await render(ComboboxEditableHost);
	const input = text(screen);

	await field(screen).fill('us');
	const press = (key: string) =>
		input.dispatchEvent(
			new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true })
		);
	press('Enter');
	press('Escape');

	await expect.element(page.getByRole('listbox')).toBeVisible();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	await expect.element(screen.getByTestId('open')).toHaveTextContent('open');
	expect(input.value).toBe('us');

	input.value = 'dollar';
	input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
	expect(labels()).toEqual(['US dollar']);
	input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
	await vi.waitFor(() => expect(labels()).toEqual(['US dollar', 'New Zealand dollar']));
});

test('an option keeps its id while the filter narrows the list around it', async () => {
	const screen = await render(ComboboxEditableHost);

	await field(screen).fill('dollar');
	await userEvent.keyboard('{ArrowDown}');
	const id = text(screen).getAttribute('aria-activedescendant');
	expect(activeLabel(text(screen))).toBe('New Zealand dollar');

	await field(screen).fill('new');
	expect(labels()).toEqual(['New Zealand dollar']);
	expect(text(screen).getAttribute('aria-activedescendant')).toBe(id);
});

test('ArrowUp while closed opens on the selected option, or the last one', async () => {
	const screen = await render(ComboboxEditableHost, { initial: 'eur' });
	text(screen).focus();

	await userEvent.keyboard('{ArrowUp}');
	expect(activeLabel(text(screen))).toBe('Euro');
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');

	await userEvent.keyboard('{ArrowUp}');
	expect(activeLabel(text(screen))).toBe('New Zealand dollar');
});

test('allowCustomValue commits the typed text on Enter, Tab and blur', async () => {
	const oncustomchange = vi.fn();
	const screen = await render(ComboboxEditableHost, { custom: true, oncustomchange });

	await field(screen).fill('Rupee');
	expect(activeLabel(text(screen))).toBeUndefined();
	await userEvent.keyboard('{Enter}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('Rupee');
	expect(text(screen).value).toBe('Rupee');
	expect(oncustomchange).toHaveBeenLastCalledWith({
		value: 'Rupee',
		previousValue: undefined,
		option: undefined,
		source: 'custom'
	});

	await field(screen).fill('Yen');
	await userEvent.keyboard('{Tab}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('Yen');

	await field(screen).fill('Won');
	outside();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('Won');
	expect(oncustomchange).toHaveBeenCalledTimes(3);

	await field(screen).fill('');
	outside();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
});

test('allowCustomValue commits the option whose label was typed', async () => {
	const oncustomchange = vi.fn();
	const screen = await render(ComboboxEditableHost, { custom: true, oncustomchange });

	await field(screen).fill('Euro');
	await userEvent.keyboard('{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(oncustomchange).toHaveBeenCalledExactlyOnceWith({
		value: 'eur',
		previousValue: undefined,
		option: expect.objectContaining({ value: 'eur' }),
		source: 'custom'
	});
});

test('allowCustomValue reports an option chosen by pointer after typing', async () => {
	const oncustomchange = vi.fn();
	const screen = await render(ComboboxEditableHost, { custom: true, oncustomchange });

	await field(screen).fill('Eu');
	await page.getByRole('option', { name: 'Euro' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(oncustomchange).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({ value: 'eur', source: 'pointer' })
	);
});

test('allowCustomValue still selects an option the user moved to', async () => {
	const screen = await render(ComboboxEditableHost, { custom: true });

	await field(screen).fill('dollar');
	await userEvent.keyboard('{ArrowDown}{Enter}');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
	expect(text(screen).value).toBe('US dollar');
});

test('a custom value is in the form before an Enter submits it', async () => {
	const submitted = vi.fn();
	const screen = await render(ComboboxEditableHost, { custom: true, onsubmit: submitted });

	await field(screen).fill('Rupee');
	await userEvent.keyboard('{Enter}');

	expect(submitted).toHaveBeenCalledWith([['currency', 'Rupee']]);
});

test('the field and listbox follow a changed value, options and disabled state', async () => {
	const screen = await render(ComboboxEditableHost, { initial: 'sek' });

	expect(text(screen).value).toBe('Swedish krona');
	(screen.getByRole('button', { name: 'Set dollar' }).element() as HTMLButtonElement).click();
	await vi.waitFor(() => expect(text(screen).value).toBe('US dollar'));

	await field(screen).fill('kr');
	expect(labels()).toEqual(['Swedish krona']);
	(screen.getByRole('button', { name: 'Add krone' }).element() as HTMLButtonElement).click();
	await vi.waitFor(() => expect(labels()).toEqual(['Swedish krona', 'Norwegian krone']));
	expect(activeLabel(text(screen))).toBe('Swedish krona');

	await userEvent.keyboard('{ArrowDown}');
	expect(activeLabel(text(screen))).toBe('Norwegian krone');
	(screen.getByRole('button', { name: 'Remove krone' }).element() as HTMLButtonElement).click();
	await vi.waitFor(() => expect(labels()).toEqual(['Swedish krona']));
	// The active option left, so the first match takes over.
	await vi.waitFor(() => expect(activeLabel(text(screen))).toBe('Swedish krona'));

	(screen.getByRole('button', { name: 'Toggle disabled' }).element() as HTMLButtonElement).click();
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(field(screen)).toBeDisabled();
});

test('works as the control of a Field', async () => {
	const { default: Host } = await import('./ComboboxEditableFieldHost.svelte');
	const screen = await render(Host);
	const control = screen.getByRole('combobox', { name: 'Currency' });

	await expect.element(control).toHaveAttribute('aria-invalid', 'true');
	await expect.element(control).toHaveAttribute('aria-required', 'true');
	await expect
		.element(control)
		.toHaveAccessibleDescription('Used for statements. Choose a currency.');
	expect(control.element().localName).toBe('input');
	expect(document.querySelector<HTMLInputElement>('[data-ui-combobox-input]')!.required).toBe(true);

	await control.fill('eu');
	await expect.element(page.getByRole('listbox', { name: 'Currency' })).toBeVisible();
});
