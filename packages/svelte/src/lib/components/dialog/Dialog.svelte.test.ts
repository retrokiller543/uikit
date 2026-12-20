import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import DialogFailureTestHost from './DialogFailureTestHost.svelte';
import DialogLabelTestHost from './DialogLabelTestHost.svelte';
import DialogTestHost from './DialogTestHost.svelte';

const ignore = ['data-testid'];
const dialogOf = (screen: { getByRole(role: string): { element(): Element } }) =>
	screen.getByRole('dialog').element() as HTMLDialogElement;

test('opens as a named, described native modal that keeps to its contract', async () => {
	const screen = await render(DialogTestHost);
	const trigger = screen.getByRole('button', { name: 'Edit account' });

	await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	await trigger.click();

	const dialog = screen.getByRole('dialog', { name: 'Edit account' });
	const description = screen.getByText('Change the account display name.');

	await expect.element(dialog).toBeVisible();
	await expect.element(dialog).toHaveAttribute('aria-describedby', description.element().id);
	await expect.element(dialog).toHaveAttribute('data-size', 'medium');
	await expect.element(dialog).toHaveClass('custom', { exact: true });
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(trigger).toHaveAttribute('aria-controls', dialog.element().id);
	expect(dialog.element().matches(':modal')).toBe(true);
	expect(dialog.element().hasAttribute('role')).toBe(false);
	expectContract(dialog.element(), 'dialog', { ignore });
});

test('opens and closes from the trigger, an external bound change and Close', async () => {
	const onopenchange = vi.fn();
	const onclose = vi.fn();
	const screen = await render(DialogTestHost, { onopenchange, onclose });
	const trigger = screen.getByRole('button', { name: 'Edit account' });
	const state = screen.getByTestId('state');

	await trigger.click();
	await expect.element(state).toHaveTextContent('open');
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: true, source: 'trigger' })
	);
	(trigger.element() as HTMLElement).click();
	await expect.element(state).toHaveTextContent('closed');
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: false, source: 'trigger' })
	);

	await screen.getByRole('button', { name: 'Open externally' }).click();
	await expect.element(screen.getByRole('dialog', { name: 'Edit account' })).toBeVisible();
	(screen.getByRole('button', { name: 'Close externally' }).element() as HTMLElement).click();
	await expect.element(state).toHaveTextContent('closed');
	await expect.poll(() => onclose.mock.calls.length).toBe(2);
	expect(onclose).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'programmatic' }));
	expect(onclose).toHaveBeenCalledTimes(2);
});

test('mounts and opens with the bound value undefined', async () => {
	const screen = await render(DialogTestHost, { unset: true });

	await expect.element(screen.getByTestId('state')).toHaveTextContent('unset');
	await screen.getByRole('button', { name: 'Edit account' }).click();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('open');
	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('closes with a return value and restores focus to the trigger', async () => {
	const onclose = vi.fn();
	const screen = await render(DialogTestHost, { onclose });
	const trigger = screen.getByRole('button', { name: 'Edit account' });

	await trigger.click();
	await screen.getByRole('button', { name: 'Save' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	await expect.element(trigger).toHaveFocus();
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'programmatic', returnValue: 'saved' })
	);
});

test('restores focus to the element that had it when opened from outside', async () => {
	const screen = await render(DialogTestHost);
	const opener = screen.getByRole('button', { name: 'Open externally' });

	await opener.click();
	await screen.getByRole('button', { name: 'Cancel' }).click();

	await expect.element(opener).toHaveFocus();
});

test('does not move focus after onclose when restoreFocus is off', async () => {
	const screen = await render(DialogTestHost, { restoreFocus: false });
	const other = screen.getByRole('button', { name: 'Close externally' });
	const onclose = () => (other.element() as HTMLElement).focus();

	await screen.rerender({ restoreFocus: false, onclose });
	await screen.getByRole('button', { name: 'Edit account' }).click();
	await screen.getByRole('button', { name: 'Cancel' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	await expect.element(other).toHaveFocus();
});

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

test('requestClose follows the veto path and close does not', async () => {
	const onrequestclose = vi.fn();
	const screen = await render(DialogTestHost, { preventClose: true, onrequestclose });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	await screen.getByRole('button', { name: 'Request close' }).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	expect(onrequestclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'programmatic', returnValue: 'requested' })
	);

	await screen.getByRole('button', { name: 'Save' }).click();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
});

test('a backdrop click closes only when closeOnOutside is set', async () => {
	const onclose = vi.fn();
	const off = await render(DialogTestHost);

	await off.getByRole('button', { name: 'Edit account' }).click();
	dialogOf(off).dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(off.getByRole('dialog')).toBeVisible();
	await off.unmount();

	const on = await render(DialogTestHost, { closeOnOutside: true, onclose });

	await on.getByRole('button', { name: 'Edit account' }).click();
	await on.getByLabelText('Account name').click();
	await expect.element(on.getByRole('dialog')).toBeVisible();
	dialogOf(on).dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(on.getByTestId('state')).toHaveTextContent('closed');
	expect(onclose).toHaveBeenCalledWith(expect.objectContaining({ source: 'outside' }));
});

test('a press inside that is released over the backdrop does not close', async () => {
	const screen = await render(DialogTestHost, { closeOnOutside: true });

	await screen.getByRole('button', { name: 'Edit account' }).click();

	const dialog = dialogOf(screen);
	const field = screen.getByLabelText('Account name').element();
	const press = (target: Element, x: number, y: number) =>
		target.dispatchEvent(
			new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y })
		);
	const rect = dialog.getBoundingClientRect();

	press(field, rect.left + 10, rect.top + 10);
	dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(screen.getByRole('dialog')).toBeVisible();

	press(dialog, 0, 0);
	dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
});

test('a consumer onpointerdown is still called', async () => {
	const onpointerdown = vi.fn();
	const screen = await render(DialogTestHost, { onpointerdown });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	await screen.getByLabelText('Account name').click();
	expect(onpointerdown).toHaveBeenCalled();
});

test('locks document scrolling while open unless preventScroll is off', async () => {
	const locked = await render(DialogTestHost);

	await locked.getByRole('button', { name: 'Edit account' }).click();
	expect(document.documentElement.style.overflow).toBe('hidden');
	await locked.getByRole('button', { name: 'Cancel' }).click();
	await expect.poll(() => document.documentElement.style.overflow).toBe('');
	await locked.unmount();

	const free = await render(DialogTestHost, { preventScroll: false });

	await free.getByRole('button', { name: 'Edit account' }).click();
	expect(document.documentElement.style.overflow).toBe('');
});

test('releases the scroll lock when unmounted while open', async () => {
	const screen = await render(DialogTestHost);

	await screen.getByRole('button', { name: 'Open externally' }).click();
	expect(document.documentElement.style.overflow).toBe('hidden');
	await screen.unmount();
	expect(document.documentElement.style.overflow).toBe('');
});

test('a native form with method dialog closes it with the button value', async () => {
	const onclose = vi.fn();
	const screen = await render(DialogTestHost, { onclose });

	await screen.getByRole('button', { name: 'Open externally' }).click();
	await screen.getByRole('button', { name: 'Submit natively' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'native', returnValue: 'native' })
	);
});

test('clears the return value when reopened', async () => {
	const onclose = vi.fn();
	const screen = await render(DialogTestHost, { onclose });

	await screen.getByRole('button', { name: 'Open externally' }).click();
	await screen.getByRole('button', { name: 'Save' }).click();
	await screen.getByRole('button', { name: 'Open externally' }).click();
	await userEvent.keyboard('{Escape}');

	await expect.poll(() => onclose.mock.calls.length).toBe(2);
	expect(onclose).toHaveBeenLastCalledWith(expect.objectContaining({ returnValue: '' }));
});

test('does not report an open when the browser refuses the modal', async () => {
	const onopenchange = vi.fn();
	const spy = vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementationOnce(() => {
		throw new DOMException('Top layer unavailable', 'InvalidStateError');
	});

	try {
		const screen = await render(DialogFailureTestHost, { onopenchange });

		await screen.getByRole('button', { name: 'Open failing dialog' }).click();
		await expect.element(screen.getByTestId('error')).toHaveTextContent('Top layer unavailable');
		expect(onopenchange).not.toHaveBeenCalled();
	} finally {
		spy.mockRestore();
	}
});

test('takes string labels and derives related ids from a supplied id', async () => {
	const screen = await render(DialogLabelTestHost);
	const dialog = screen.getByRole('dialog', { name: 'Reconcile account' });

	expect(dialog.element().id).toBe('reconciliation');
	await expect.element(dialog).toHaveAttribute('aria-labelledby', 'reconciliation-title');
	await expect.element(dialog).toHaveAttribute('aria-describedby', 'reconciliation-description');
	await expect.element(screen.getByText('Match the statement.')).toBeVisible();
});

test('returns focus to the trigger even when clicking it does not focus it', async () => {
	const screen = await render(DialogTestHost);
	const trigger = screen.getByRole('button', { name: 'Edit account' });

	(screen.getByLabelText('Outside field').element() as HTMLElement).focus();
	// A scripted click doesn't focus the button, as in Safari.
	(trigger.element() as HTMLElement).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await screen.getByRole('button', { name: 'Cancel' }).click();

	await expect.element(trigger).toHaveFocus();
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

test('requestClose falls back to a cancel event where the method is missing', async () => {
	const onclose = vi.fn();
	const onrequestclose = vi.fn();
	const screen = await render(DialogTestHost, { onclose, onrequestclose });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	Object.defineProperty(dialogOf(screen), 'requestClose', { value: undefined });
	await screen.getByRole('button', { name: 'Request close' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onrequestclose).toHaveBeenCalledTimes(1);
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'programmatic', returnValue: 'requested' })
	);
});

test('a vetoed requestClose leaves no source behind for the next close', async () => {
	const onclose = vi.fn();
	const screen = await render(DialogTestHost, { preventClose: true, onclose });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	await screen.getByRole('button', { name: 'Request close' }).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	dialogOf(screen).close();

	await expect.poll(() => onclose.mock.calls.length).toBe(1);
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'native', returnValue: '' })
	);
});

test('reports nothing after it was unmounted while open', async () => {
	const onclose = vi.fn();
	const onopenchange = vi.fn();
	const screen = await render(DialogTestHost, { onclose, onopenchange });

	await screen.getByRole('button', { name: 'Edit account' }).click();
	expect(onopenchange).toHaveBeenCalledTimes(1);
	await screen.unmount();
	await new Promise((resolve) => setTimeout(resolve, 50));

	expect(onclose).not.toHaveBeenCalled();
	expect(onopenchange).toHaveBeenCalledTimes(1);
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

test('decides Escape itself when focus is in a manual popover, however often it is pressed', async () => {
	const oncancel = vi.fn();
	const onrequestclose = vi.fn();
	const screen = await render(DialogTestHost, { closeOnEscape: false, onrequestclose });
	const popover = screen.getByTestId('inner-popover').element() as HTMLElement;

	await screen.getByRole('button', { name: 'Edit account' }).click();
	// Chromium lets a page cancel only so many of these, so none may be left to chance.
	dialogOf(screen).addEventListener('cancel', oncancel);
	popover.popover = 'manual';
	popover.showPopover();
	popover.querySelector('button')!.focus();
	for (let press = 0; press < 4; press += 1) await userEvent.keyboard('{Escape}');

	expect(onrequestclose).toHaveBeenCalledTimes(4);
	expect(oncancel).not.toHaveBeenCalled();
	expect(dialogOf(screen).open).toBe(true);
	expect(popover.matches(':popover-open')).toBe(true);
});
