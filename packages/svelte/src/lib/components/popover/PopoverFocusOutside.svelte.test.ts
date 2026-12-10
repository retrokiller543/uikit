import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import PopoverTestHost from './PopoverTestHost.svelte';

afterEach(() => {
	document.querySelectorAll('[data-ui-floating-layer]').forEach((element) => element.remove());
});

const openAtLastControl = async (props: Parameters<typeof render<typeof PopoverTestHost>>[1]) => {
	const screen = await render(PopoverTestHost, props);
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	screen.getByRole('button', { name: 'Close panel' }).element().focus();

	return { screen, trigger };
};

test('tabbing out of the panel closes it, keeps focus there and reports outside', async () => {
	const onopenchange = vi.fn();
	const { screen, trigger } = await openAtLastControl({ onopenchange });

	await userEvent.tab();

	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(screen.getByRole('button', { name: 'External open' })).toHaveFocus();
	expect(onopenchange).toHaveBeenLastCalledWith({
		open: false,
		source: 'outside',
		trigger: trigger.element()
	});
});

test('Shift+Tab from the panel back to the trigger keeps it open', async () => {
	const screen = await render(PopoverTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	await userEvent.tab({ shift: true });

	await expect.element(trigger).toHaveFocus();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('tabbing out keeps it open with closeOnOutside off', async () => {
	const { screen } = await openAtLastControl({ closeOnOutside: false });

	await userEvent.tab();

	await expect.element(screen.getByRole('button', { name: 'External open' })).toHaveFocus();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('focus moving to another element in the panel keeps it open', async () => {
	const screen = await render(PopoverTestHost);

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	await userEvent.tab();

	await expect.element(screen.getByRole('button', { name: 'Close panel' })).toHaveFocus();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
});
