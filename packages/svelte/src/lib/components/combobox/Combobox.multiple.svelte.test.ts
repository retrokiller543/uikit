import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import ComboboxMultipleHost from './ComboboxMultipleHost.svelte';
import type { ComboboxMultipleChange } from './types.js';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxMultipleHost>>>;

const combobox = (screen: Screen) => screen.getByRole('combobox', { name: 'Currencies' });
const listbox = () => page.getByRole('listbox', { name: 'Currencies' });
const option = (name: string) => page.getByRole('option', { name, exact: true });
// The text of each selected value, without its remove button.
const tags = () =>
	[...document.querySelectorAll('[data-ui-combobox-tag]')].map((tag) => {
		const copy = tag.cloneNode(true) as Element;
		copy.querySelector('[data-ui-combobox-remove]')?.remove();

		return copy.textContent?.trim().replace(/\s+/g, ' ');
	});
const press = (screen: Screen, name: string) =>
	(screen.getByRole('button', { name }).element() as HTMLButtonElement).click();

function activeLabel(control: Element): string | undefined {
	const id = control.getAttribute('aria-activedescendant');

	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
}

test('marks the listbox multiselectable, every option selected or not, and keeps the contract', async () => {
	const screen = await render(ComboboxMultipleHost, { initial: ['eur'], removable: true });
	const trigger = combobox(screen);
	const root = trigger.element().closest('[data-ui-combobox]')!;

	expect(trigger.element().localName).toBe('button');
	expect(root).toHaveAttribute('data-multiple');
	expect(root).toHaveClass('custom-combobox');
	await trigger.click();

	await expect.element(listbox()).toHaveAttribute('aria-multiselectable', 'true');
	await expect.element(option('Euro')).toHaveAttribute('aria-selected', 'true');
	await expect.element(option('US dollar')).toHaveAttribute('aria-selected', 'false');
	expect(
		root.querySelector('[data-ui-combobox-selected] [data-ui-combobox-remove]')
	).not.toBeNull();
	expectContract(root, 'combobox', { with: ['floating'] });
});

test('the pointer adds and removes values while the listbox stays open, but not disabled ones', async () => {
	const onvaluechange = vi.fn<(change: ComboboxMultipleChange) => void>();
	const screen = await render(ComboboxMultipleHost, { onvaluechange });
	const trigger = combobox(screen);

	await trigger.click();
	await option('US dollar').click();
	await option('Euro').click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd,eur');
	await expect.element(listbox()).toBeVisible();
	await expect.element(option('US dollar')).toHaveAttribute('aria-selected', 'true');
	expect(tags()).toEqual(['US dollar', 'Euro']);
	expect(document.activeElement).toBe(trigger.element());
	expect(onvaluechange).toHaveBeenLastCalledWith({
		value: ['usd', 'eur'],
		previousValue: ['usd'],
		option: expect.objectContaining({ value: 'eur' }),
		selected: true,
		source: 'pointer'
	});

	await option('US dollar').click();
	(option('Pound').element() as HTMLElement).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	await expect.element(option('US dollar')).toHaveAttribute('aria-selected', 'false');
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: ['eur'], selected: false, source: 'pointer' })
	);
	// The payload's arrays are the consumer's own copies, not reactive proxies.
	const change = onvaluechange.mock.lastCall![0];
	expect(structuredClone(change.value)).toEqual(['eur']);
	expect(structuredClone(change.previousValue)).toEqual(['usd', 'eur']);
});

test('Enter and Space add and remove the active option, and Tab only closes', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxMultipleHost, { initial: ['usd'], onvaluechange });
	const trigger = combobox(screen).element() as HTMLElement;
	trigger.focus();

	await userEvent.keyboard('{ArrowDown}');
	expect(activeLabel(trigger)).toBe('US dollar');

	await userEvent.keyboard('{ArrowDown}{Enter}');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd,nzd');
	await expect.element(listbox()).toBeVisible();

	await userEvent.keyboard('{ArrowUp} ');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('nzd');
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: ['nzd'], selected: false, source: 'keyboard' })
	);

	await userEvent.keyboard('{Tab}');
	await expect.element(listbox()).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('nzd');
	expect(onvaluechange).toHaveBeenCalledTimes(2);
});

test('Escape and Alt+ArrowUp close without changing the values', async () => {
	const screen = await render(ComboboxMultipleHost, { initial: ['sek'] });
	(combobox(screen).element() as HTMLElement).focus();

	await userEvent.keyboard('{Enter}');
	await expect.element(listbox()).toBeVisible();
	await userEvent.keyboard('{Escape}');
	await expect.element(listbox()).not.toBeInTheDocument();

	await userEvent.keyboard('{ArrowDown}{Alt>}{ArrowUp}{/Alt}');
	await expect.element(listbox()).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');
});

test('the button announces the selected labels and shows the placeholder while empty', async () => {
	const screen = await render(ComboboxMultipleHost);
	const trigger = combobox(screen);
	const value = trigger.element().querySelector('[data-ui-combobox-value]')!;

	await expect.element(trigger).toHaveTextContent('Choose currencies');
	expect(value).toHaveAttribute('data-placeholder');
	expect(document.querySelector('[data-ui-combobox-selected]')).toBeNull();

	press(screen, 'Set two');

	await expect.element(trigger).toHaveTextContent('US dollar, Swedish krona');
	expect(value).not.toHaveAttribute('data-placeholder');
	expect(tags()).toEqual(['US dollar', 'Swedish krona']);
});

test('follows a value, options and disabled state set by the parent', async () => {
	const screen = await render(ComboboxMultipleHost, { initial: ['nok'], removable: true });

	expect(tags()).toEqual([]);
	press(screen, 'Add krone');
	await vi.waitFor(() => expect(tags()).toEqual(['Norwegian krone']));

	press(screen, 'Set two');
	await combobox(screen).click();
	await expect.element(option('US dollar')).toHaveAttribute('aria-selected', 'true');
	await expect.element(option('Norwegian krone')).toHaveAttribute('aria-selected', 'false');

	press(screen, 'Toggle disabled');
	await expect.element(listbox()).not.toBeInTheDocument();
	await expect.element(combobox(screen)).toBeDisabled();
	expect(document.querySelector('[data-ui-combobox-remove]')).toBeNull();
});

test('mounts with a bound undefined value and adds the first value', async () => {
	const screen = await render(ComboboxMultipleHost);

	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	await combobox(screen).click();
	await option('Euro').click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
});

test('a default value is kept by the combobox itself', async () => {
	const screen = await render(ComboboxMultipleHost, { mode: 'default', initial: ['sek'] });

	await combobox(screen).click();
	await option('Euro').click();

	expect(tags()).toEqual(['Swedish krona', 'Euro']);
});

test('the selected snippet replaces each value content', async () => {
	const screen = await render(ComboboxMultipleHost, {
		initial: ['eur', 'gbp'],
		removable: true,
		custom: true
	});

	await expect.element(screen.getByTestId('tag-eur')).toHaveTextContent('EUR');
	expect(tags()).toEqual(['EUR removable', 'GBP fixed']);
});
