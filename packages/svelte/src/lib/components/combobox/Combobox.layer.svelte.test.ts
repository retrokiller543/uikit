import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import ComboboxLayerHost from './ComboboxLayerHost.svelte';
import ComboboxTestHost from './ComboboxTestHost.svelte';

test('renders the listbox right after the trigger as a manual popover, hidden while closed', async () => {
	const screen = await render(ComboboxTestHost);
	const trigger = screen.getByRole('combobox', { name: 'Currency' }).element();
	const listbox = trigger.nextElementSibling!;

	expect(listbox).toHaveAttribute('data-ui-combobox-listbox');
	expect(listbox).toHaveAttribute('role', 'listbox');
	expect(listbox).toHaveAttribute('popover', 'manual');
	expect(trigger.getAttribute('aria-controls')).toBe(listbox.id);
	expect(listbox.matches(':popover-open')).toBe(false);

	trigger.focus();
	await userEvent.keyboard('{ArrowDown}');

	expect(listbox.matches(':popover-open')).toBe(true);
	expect(trigger.nextElementSibling).toBe(listbox);
});

test('Escape closes the listbox inside an open dialog, not the dialog', async () => {
	const screen = await render(ComboboxLayerHost, { within: 'dialog' });
	const dialog = screen.getByTestId('parent').element() as HTMLDialogElement;
	const trigger = page.getByRole('combobox', { name: 'Currency' });

	dialog.showModal();
	await trigger.click();
	await expect.element(page.getByRole('listbox')).toBeVisible();

	await userEvent.keyboard('{Escape}');

	await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
	expect(dialog.open).toBe(true);
});

test('selecting an option keeps an open auto popover open', async () => {
	const screen = await render(ComboboxLayerHost, { within: 'popover' });
	const parent = screen.getByTestId('parent').element() as HTMLElement;

	parent.showPopover();
	await page.getByRole('combobox', { name: 'Currency' }).click();
	await page.getByRole('option', { name: 'Euro' }).click();

	await expect.element(page.getByRole('combobox', { name: 'Currency' })).toHaveTextContent('Euro');
	expect(parent.matches(':popover-open')).toBe(true);
});

test('caps a long unthemed listbox to the viewport and scrolls it', async () => {
	const screen = await render(ComboboxTestHost, { count: 60 });

	await screen.getByRole('combobox', { name: 'Currency' }).click();

	const listbox = page.getByRole('listbox').element();
	expect(listbox.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
	expect(getComputedStyle(listbox).overflowY).toBe('auto');
	expect(listbox.scrollHeight).toBeGreaterThan(listbox.clientHeight);
});
