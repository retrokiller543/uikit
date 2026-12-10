import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import ComboboxTestHost from './ComboboxTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render<typeof ComboboxTestHost>>>;

const combobox = (screen: Screen) => screen.getByRole('combobox', { name: 'Currency' });

function activeLabel(trigger: Element): string | undefined {
	const id = trigger.getAttribute('aria-activedescendant');

	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
}

async function focusTrigger(screen: Screen): Promise<HTMLElement> {
	const trigger = combobox(screen).element() as HTMLElement;
	trigger.focus();
	return trigger;
}

test('renders a named button combobox showing the placeholder', async () => {
	const screen = await render(ComboboxTestHost);
	const trigger = combobox(screen);
	const root = trigger.element().closest('[data-ui-combobox]')!;

	expect(trigger.element().localName).toBe('button');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect.element(trigger).not.toHaveAttribute('aria-haspopup');
	await expect.element(trigger).toHaveTextContent('Choose a currency');
	expect(root.querySelector('[data-ui-combobox-value]')).toHaveAttribute('data-placeholder');
	expect(root).toHaveClass('custom-combobox');
	await expect.element(trigger).toHaveAttribute('data-testid', 'trigger');
});

test('opens a listbox named like the combobox and selects with the pointer', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxTestHost, { onvaluechange });
	const trigger = combobox(screen);

	await trigger.click();

	const listbox = page.getByRole('listbox', { name: 'Currency' });
	await expect.element(listbox).toBeVisible();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	expect(trigger.element().getAttribute('aria-controls')).toBe(listbox.element().id);
	expect(listbox.element()).toHaveAttribute('data-kind', 'listbox');
	expect(listbox.element().getBoundingClientRect().width).toBeGreaterThanOrEqual(
		trigger.element().getBoundingClientRect().width - 1
	);
	expect(page.getByRole('option').elements()).toHaveLength(6);
	expect(activeLabel(trigger.element())).toBe('Swedish krona');

	await page.getByRole('option', { name: 'Euro' }).click();

	await expect.element(listbox).not.toBeInTheDocument();
	await expect.element(trigger).toHaveTextContent('Euro');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(document.activeElement).toBe(trigger.element());
	expect(onvaluechange).toHaveBeenCalledExactlyOnceWith({
		value: 'eur',
		previousValue: undefined,
		option: expect.objectContaining({ value: 'eur', data: { code: 'EUR' } }),
		source: 'pointer'
	});
});

test('opens on the selected option and moves without wrapping, skipping disabled ones', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'usd' });
	const trigger = await focusTrigger(screen);

	await userEvent.keyboard('{ArrowDown}');
	await expect.element(page.getByRole('listbox')).toBeVisible();
	expect(activeLabel(trigger)).toBe('US dollar');

	await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
	expect(activeLabel(trigger)).toBe('Norwegian krone');

	await userEvent.keyboard('{Home}{ArrowUp}');
	expect(activeLabel(trigger)).toBe('Swedish krona');

	await userEvent.keyboard('{End}');
	expect(activeLabel(trigger)).toBe('Norwegian krone');

	await userEvent.keyboard('{PageUp}');
	expect(activeLabel(trigger)).toBe('Swedish krona');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
});

test('Home and End open the listbox on the first and last option', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'usd' });
	const trigger = await focusTrigger(screen);

	await userEvent.keyboard('{End}');
	expect(activeLabel(trigger)).toBe('Norwegian krone');

	await userEvent.keyboard('{Escape}{Home}');
	expect(activeLabel(trigger)).toBe('Swedish krona');
});

test('Enter selects the active option and reports the keyboard', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ComboboxTestHost, { initial: 'sek', onvaluechange });
	const trigger = await focusTrigger(screen);

	await userEvent.keyboard('{Enter}');
	await expect.element(page.getByRole('listbox')).toBeVisible();
	await userEvent.keyboard('{ArrowDown}{Enter}');

	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(onvaluechange).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({ value: 'eur', previousValue: 'sek', source: 'keyboard' })
	);
	expect(document.activeElement).toBe(trigger);
});

test('Space opens and selects without toggling twice', async () => {
	const screen = await render(ComboboxTestHost);
	await focusTrigger(screen);

	await userEvent.keyboard(' ');
	await expect.element(page.getByRole('listbox')).toBeVisible();

	await userEvent.keyboard('{ArrowDown} ');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
});

test('Escape closes without selecting; Alt+ArrowUp selects', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'sek' });
	await focusTrigger(screen);

	await userEvent.keyboard('{ArrowDown}{ArrowDown}{Escape}');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');

	await userEvent.keyboard('{ArrowDown}{ArrowDown}{Alt>}{ArrowUp}{/Alt}');
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
});

test('Tab selects the active option and moves focus on', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'sek' });
	const trigger = await focusTrigger(screen);

	await userEvent.keyboard('{ArrowDown}{ArrowDown}');
	await userEvent.tab();

	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(document.activeElement).not.toBe(trigger);
});

test('typeahead matches labels and keywords and cycles on a repeated letter', async () => {
	const screen = await render(ComboboxTestHost);
	const trigger = await focusTrigger(screen);

	await userEvent.keyboard('n');
	await expect.element(page.getByRole('listbox')).toBeVisible();
	expect(activeLabel(trigger)).toBe('New Zealand dollar');

	await userEvent.keyboard('n');
	expect(activeLabel(trigger)).toBe('Norwegian krone');

	await new Promise((resolve) => setTimeout(resolve, 600));
	await userEvent.keyboard('k');
	expect(activeLabel(trigger)).toBe('New Zealand dollar');

	await new Promise((resolve) => setTimeout(resolve, 600));
	await userEvent.keyboard('{Home}new z');
	expect(activeLabel(trigger)).toBe('New Zealand dollar');
	await expect.element(page.getByRole('listbox')).toBeVisible();
});

test('the pointer activates options and disabled options stay inert', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'sek' });
	const trigger = combobox(screen);

	await trigger.click();
	await userEvent.hover(page.getByRole('option', { name: 'US dollar' }));
	await expect
		.element(page.getByRole('option', { name: 'US dollar' }))
		.toHaveAttribute('data-active');

	const pound = page.getByRole('option', { name: 'Pound' });
	await expect.element(pound).toHaveAttribute('aria-disabled', 'true');
	await pound.click({ force: true });

	await expect.element(page.getByRole('listbox')).toBeVisible();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');
});

test('closes on a press outside and when focus leaves', async () => {
	const screen = await render(ComboboxTestHost);
	const trigger = combobox(screen);

	await trigger.click();
	document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');

	await trigger.click();
	(screen.getByRole('button', { name: 'Reset' }).element() as HTMLElement).focus();
	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
});

test('renders the option snippet inside each option', async () => {
	const screen = await render(ComboboxTestHost, { mode: 'custom', initial: 'eur' });

	await combobox(screen).click();

	await expect.element(page.getByTestId('custom-usd')).toHaveTextContent('USD');
	await expect
		.element(page.getByRole('option', { name: 'EUR Euro (selected)' }))
		.toHaveAttribute('aria-selected', 'true');
});

test('runs the consumer onkeydown first and skips its own handling when prevented', async () => {
	const onkeydown = vi.fn((event: KeyboardEvent) => event.preventDefault());
	const screen = await render(ComboboxTestHost, { onkeydown });
	await focusTrigger(screen);

	await userEvent.keyboard('{ArrowDown}');

	expect(onkeydown).toHaveBeenCalledOnce();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
});

test('keeps to its contract, open and closed', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'eur' });
	const trigger = combobox(screen);
	const root = trigger.element().closest('[data-ui-combobox]')!;

	expectContract(root, 'combobox', { with: ['floating'], ignore: ['data-testid'] });

	await trigger.click();
	await userEvent.keyboard('{ArrowDown}');
	expectContract(root, 'combobox', { with: ['floating'], ignore: ['data-testid'] });

	// The listbox is also the floating layer, so its layer attributes come from that contract.
	const listbox = document.querySelector('[data-ui-combobox-listbox]')!;
	expectContract(listbox, 'combobox', { part: 'listbox', with: ['floating'] });
});

test('a click focuses the trigger, as Safari does not', async () => {
	const screen = await render(ComboboxTestHost);
	const trigger = combobox(screen).element() as HTMLButtonElement;

	trigger.blur();
	trigger.click();

	await expect.element(page.getByRole('listbox')).toBeVisible();
	expect(document.activeElement).toBe(trigger);
});

test('a bound open places the active option on the selected one', async () => {
	const screen = await render(ComboboxTestHost, { initial: 'usd' });

	(screen.getByRole('button', { name: 'Open externally' }).element() as HTMLButtonElement).click();

	await expect.element(page.getByRole('listbox')).toBeVisible();
	await expect
		.element(page.getByRole('option', { name: 'US dollar' }))
		.toHaveAttribute('data-active');
});

test('the listbox takes the label text as it is when it opens', async () => {
	const screen = await render(ComboboxTestHost);
	const trigger = combobox(screen).element() as HTMLButtonElement;

	trigger.click();
	await expect.element(page.getByRole('listbox', { name: 'Currency' })).toBeVisible();
	await userEvent.keyboard('{Escape}');

	document.querySelector('label[for="currency"]')!.textContent = 'Money';
	trigger.click();

	await expect.element(page.getByRole('listbox', { name: 'Money' })).toBeVisible();
});

test('pressing the label while open closes the listbox', async () => {
	const screen = await render(ComboboxTestHost);

	await combobox(screen).click();
	await expect.element(page.getByRole('listbox')).toBeVisible();

	await page.getByText('Currency', { exact: true }).click();

	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
});
