import type { ComponentProps } from 'svelte';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { dialogOf } from '../../test/dialog-fixtures.js';
import DialogTestHost from './DialogTestHost.svelte';

test('Escape requests a close that the consumer can veto', async () => {
	const onrequestclose = vi.fn();
	const screen = await render(DialogTestHost, { preventClose: true, onrequestclose });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByRole('dialog')).toBeVisible();
	expect(onrequestclose).toHaveBeenCalledWith(expect.objectContaining({ source: 'escape' }));
});

test('Escape closes, and is ignored when closeOnEscape is off', async () => {
	const onclose = vi.fn();
	const first = await render(DialogTestHost, { onclose });

	await first.getByRole('button', { name: 'Edit account' }).click();
	await userEvent.keyboard('{Escape}');
	await expect.element(first.getByTestId('state')).toHaveTextContent('closed');
	expect(onclose).toHaveBeenCalledWith(expect.objectContaining({ source: 'escape' }));
	await first.unmount();

	const second = await render(DialogTestHost, { closeOnEscape: false });

	await second.getByRole('button', { name: 'Edit account' }).click();
	await userEvent.keyboard('{Escape}');
	await expect.element(second.getByRole('dialog')).toBeVisible();
});

test('Escape cannot bypass closeOnEscape or a veto, however often it is pressed', async () => {
	const off = await render(DialogTestHost, { closeOnEscape: false });

	await off.getByRole('button', { name: 'Edit account' }).click();
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await expect.element(off.getByRole('dialog')).toBeVisible();
	await off.unmount();

	const onrequestclose = vi.fn();
	const vetoed = await render(DialogTestHost, { preventClose: true, onrequestclose });

	await vetoed.getByRole('button', { name: 'Edit account' }).click();
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await expect.element(vetoed.getByRole('dialog')).toBeVisible();
	expect(onrequestclose).toHaveBeenCalledTimes(3);
});

test('asks onrequestclose once for an Escape that closes', async () => {
	const onrequestclose = vi.fn();
	const screen = await render(DialogTestHost, { onrequestclose });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onrequestclose).toHaveBeenCalledTimes(1);
});

test('leaves Escape to an open popover inside the dialog', async () => {
	const onrequestclose = vi.fn();
	const screen = await render(DialogTestHost, { closeOnEscape: false, onrequestclose });
	const popover = screen.getByTestId('inner-popover').element() as HTMLElement;

	await screen.getByRole('button', { name: 'Edit account' }).click();
	popover.showPopover();
	expect(popover.matches(':popover-open')).toBe(true);
	await userEvent.keyboard('{Escape}');

	expect(popover.matches(':popover-open')).toBe(false);
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	expect(onrequestclose).not.toHaveBeenCalled();
});

/**
 * Opens the dialog, shows its popover as a manual one, focuses it and presses Escape this many
 * times. Chromium lets a page cancel only so many of these, so none may be left to chance.
 */
async function escapeFromManualPopover(
	props: Partial<ComponentProps<typeof DialogTestHost>>,
	beforePresses?: (dialog: HTMLDialogElement) => void
) {
	const screen = await render(DialogTestHost, props);
	const popover = screen.getByTestId('inner-popover').element() as HTMLElement;

	await screen.getByRole('button', { name: 'Edit account' }).click();
	beforePresses?.(dialogOf(screen));
	popover.popover = 'manual';
	popover.showPopover();
	popover.querySelector('button')!.focus();
	for (let press = 0; press < 4; press += 1) await userEvent.keyboard('{Escape}');

	return { screen, popover };
}

test('decides Escape itself when focus is in a manual popover, however often it is pressed', async () => {
	const oncancel = vi.fn();
	const onrequestclose = vi.fn();
	const { screen, popover } = await escapeFromManualPopover(
		{ closeOnEscape: false, onrequestclose },
		(dialog) => dialog.addEventListener('cancel', oncancel)
	);

	expect(onrequestclose).toHaveBeenCalledTimes(4);
	expect(oncancel).not.toHaveBeenCalled();
	expect(dialogOf(screen).open).toBe(true);
	expect(popover.matches(':popover-open')).toBe(true);
});

test('keeps a vetoed Escape vetoed when focus is in a manual popover, however often it is pressed', async () => {
	const onrequestclose = vi.fn();
	const { screen, popover } = await escapeFromManualPopover({
		preventClose: true,
		onrequestclose
	});

	expect(onrequestclose).toHaveBeenCalledTimes(4);
	expect(dialogOf(screen).open).toBe(true);
	expect(popover.matches(':popover-open')).toBe(true);
});
