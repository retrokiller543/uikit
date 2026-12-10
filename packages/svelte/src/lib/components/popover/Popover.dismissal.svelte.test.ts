import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import PopoverTestHost from './PopoverTestHost.svelte';

afterEach(() => {
	document.querySelectorAll('[data-ui-floating-layer]').forEach((element) => element.remove());
});

const pressEscape = () => userEvent.keyboard('{Escape}');

test('a press on an outside toggle that flips open leaves the panel closed', async () => {
	const screen = await render(PopoverTestHost);

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await screen.getByRole('button', { name: 'External toggle' }).click();

	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('false');
});

test('focus landing outside during a pointer press does not close it', async () => {
	const screen = await render(PopoverTestHost);
	const outside = screen.getByTestId('outside').element() as HTMLElement;

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();

	outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
	outside.focus();
	await expect.element(screen.getByRole('dialog')).toBeVisible();

	outside.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
	await new Promise((resolve) => setTimeout(resolve, 20));
	outside.blur();
	outside.focus();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('a hidden input is not taken for the first control to focus', async () => {
	const screen = await render(PopoverTestHost, { hiddenFirst: true });

	await screen.getByRole('button', { name: 'Account actions' }).click();

	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
});

test('mounted open without ids, the panel is named by the trigger text', async () => {
	const screen = await render(PopoverTestHost, { initialOpen: true });

	await expect.element(screen.getByRole('dialog', { name: 'Account actions' })).toBeVisible();
});

test('a trigger-opened panel does not leave a marker for a later parent opening', async () => {
	const screen = await render(PopoverTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	await trigger.click();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();

	(document.activeElement as HTMLElement).blur();
	expect(document.activeElement).toBe(document.body);
	await (screen.getByRole('button', { name: 'External open' }).element() as HTMLElement).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await new Promise((resolve) => setTimeout(resolve, 20));

	expect(screen.getByRole('dialog').element().contains(document.activeElement)).toBe(false);
});

test('with both dismissals off an enclosing dialog does not see Escape', async () => {
	const onhostdialogclose = vi.fn();
	const screen = await render(PopoverTestHost, {
		inDialog: true,
		initialOpen: true,
		autoFocus: false,
		closeOnEscape: false,
		closeOnOutside: false,
		onhostdialogclose
	});

	screen.getByRole('button', { name: 'Account actions' }).element().focus();
	await pressEscape();

	await expect.element(screen.getByRole('dialog', { name: 'Account actions' })).toBeVisible();
	expect(onhostdialogclose).not.toHaveBeenCalled();
	expect(
		(screen.getByRole('dialog', { name: 'Host dialog' }).element() as HTMLDialogElement).open
	).toBe(true);
});

test('Escape closes only the innermost of nested popovers when the outer is manual', async () => {
	const screen = await render(PopoverTestHost, { nested: true, closeOnOutside: false });

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await screen.getByRole('button', { name: 'More options' }).click();
	await expect.element(screen.getByRole('button', { name: 'Inner action' })).toBeVisible();

	await pressEscape();
	await expect
		.element(screen.getByRole('button', { name: 'Inner action' }))
		.not.toBeInTheDocument();
	await expect.element(screen.getByRole('dialog', { name: 'Account actions' })).toBeVisible();

	await pressEscape();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});
