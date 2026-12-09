import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ConfirmDialogBareTestHost from './ConfirmDialogBareTestHost.svelte';
import ConfirmDialogFormTestHost from './ConfirmDialogFormTestHost.svelte';
import ConfirmDialogTestHost from './ConfirmDialogTestHost.svelte';

const ignore = ['data-testid'];

const deferred = () => {
	let resolve!: () => void;
	let reject!: (error: unknown) => void;
	const promise = new Promise<void>((res, rej) => ((resolve = res), (reject = rej)));

	return { promise, resolve, reject };
};

test('is a named, described alert dialog with cancel focused, and keeps to its contract', async () => {
	const screen = await render(ConfirmDialogTestHost);

	await screen.getByRole('button', { name: 'Delete account' }).click();

	const dialog = screen.getByRole('alertdialog', { name: 'Delete Everyday account?' });
	const description = screen.getByText('This permanently removes access to the account.');

	await expect.element(dialog).toBeVisible();
	await expect.element(dialog).toHaveAttribute('aria-describedby', description.element().id);
	await expect.element(dialog).toHaveAttribute('data-size', 'small');
	await expect.element(dialog).toHaveClass('custom', { exact: true });
	await expect.element(screen.getByRole('button', { name: 'Keep account' })).toHaveFocus();
	expect((dialog.element() as HTMLDialogElement).matches(':modal')).toBe(true);
	expectContract(dialog.element(), 'confirm-dialog', { ignore });
});

test('focuses confirm when asked to', async () => {
	const screen = await render(ConfirmDialogTestHost, { initialFocus: 'confirm' });

	await screen.getByRole('button', { name: 'Delete account' }).click();

	await expect.element(screen.getByRole('button', { name: 'Delete permanently' })).toHaveFocus();
});

test('cancel closes with the return value cancel and focus returns to the trigger', async () => {
	const onclose = vi.fn();
	const onconfirm = vi.fn();
	const screen = await render(ConfirmDialogTestHost, { onclose, onconfirm });
	const trigger = screen.getByRole('button', { name: 'Delete account' });

	await trigger.click();
	await screen.getByRole('button', { name: 'Keep account' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	await expect.element(trigger).toHaveFocus();
	expect(onclose).toHaveBeenCalledWith(expect.objectContaining({ returnValue: 'cancel' }));
	expect(onconfirm).not.toHaveBeenCalled();
});

test('Escape cancels and a backdrop click does not', async () => {
	const onclose = vi.fn();
	const screen = await render(ConfirmDialogTestHost, { onclose });

	await screen.getByRole('button', { name: 'Delete account' }).click();
	const dialog = screen.getByRole('alertdialog').element();

	dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(screen.getByRole('alertdialog')).toBeVisible();
	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'escape', returnValue: 'cancel' })
	);
});

test('confirm calls onconfirm and closes with the return value confirm', async () => {
	const onclose = vi.fn();
	const onconfirm = vi.fn();
	const screen = await render(ConfirmDialogTestHost, { onclose, onconfirm });

	await screen.getByRole('button', { name: 'Delete account' }).click();
	await screen.getByRole('button', { name: 'Delete permanently' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onconfirm).toHaveBeenCalledTimes(1);
	expect(onclose).toHaveBeenCalledWith(expect.objectContaining({ returnValue: 'confirm' }));
});

test('stays open and busy while onconfirm is pending, then closes', async () => {
	const pending = deferred();
	const onconfirm = vi.fn(() => pending.promise);
	const screen = await render(ConfirmDialogTestHost, { onconfirm });
	const confirm = screen.getByRole('button', { name: 'Delete permanently' });
	const cancel = screen.getByRole('button', { name: 'Keep account' });

	await screen.getByRole('button', { name: 'Delete account' }).click();
	await confirm.click();

	const dialog = screen.getByRole('alertdialog');

	await expect.element(dialog).toHaveAttribute('data-busy');
	await expect.element(confirm).toHaveAttribute('aria-disabled', 'true');
	await expect.element(confirm).toHaveAccessibleName('Delete permanently');
	// Playwright refuses to click aria-disabled controls, so click them the way a script would.
	(confirm.element() as HTMLElement).click();
	(cancel.element() as HTMLElement).click();
	await userEvent.keyboard('{Escape}');
	await expect.element(dialog).toBeVisible();
	expect(onconfirm).toHaveBeenCalledTimes(1);

	pending.resolve();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
});

test('a rejected onconfirm keeps the dialog open, reports the error and can be retried', async () => {
	const failure = new Error('Server said no');
	const onerror = vi.fn();
	const onconfirm = vi.fn().mockRejectedValueOnce(failure).mockResolvedValueOnce(undefined);
	const screen = await render(ConfirmDialogTestHost, { onconfirm, onerror });
	const confirm = screen.getByRole('button', { name: 'Delete permanently' });

	await screen.getByRole('button', { name: 'Delete account' }).click();
	await confirm.click();

	const dialog = screen.getByRole('alertdialog');

	await expect.element(dialog).toHaveAttribute('data-failed');
	await expect.element(dialog).not.toHaveAttribute('data-busy');
	await expect.element(dialog).toBeVisible();
	expect(onerror).toHaveBeenCalledWith(failure);

	await confirm.click();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onconfirm).toHaveBeenCalledTimes(2);
});

test('does not submit a form it is rendered inside', async () => {
	const onsubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
	const screen = await render(ConfirmDialogTestHost, { onsubmit });

	await screen.getByRole('button', { name: 'Delete account' }).click();
	await screen.getByRole('button', { name: 'Delete permanently' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	expect(onsubmit).not.toHaveBeenCalled();
});

test('confirm submits a native method=dialog form that validates first', async () => {
	const onclose = vi.fn();
	const onconfirm = vi.fn();
	const screen = await render(ConfirmDialogFormTestHost, { onclose, onconfirm });
	const confirm = screen.getByRole('button', { name: 'Remove payment' });

	await expect.element(confirm).toHaveAttribute('form', 'remove-payment');
	await confirm.click();
	await expect.element(screen.getByRole('alertdialog')).toBeVisible();
	expect(onclose).not.toHaveBeenCalled();

	await screen.getByLabelText('Reason').fill('Moved banks');
	await confirm.click();

	await expect.poll(() => onclose.mock.calls.length).toBe(1);
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({ source: 'native', returnValue: 'confirm' })
	);
	expect(onconfirm).not.toHaveBeenCalled();
});

test('Escape stays ignored while busy, however often it is pressed', async () => {
	const pending = deferred();
	const screen = await render(ConfirmDialogTestHost, { onconfirm: () => pending.promise });

	await screen.getByRole('button', { name: 'Delete account' }).click();
	await screen.getByRole('button', { name: 'Delete permanently' }).click();
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByRole('alertdialog')).toBeVisible();

	pending.resolve();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
});

test('a failure does not survive closing and reopening', async () => {
	const onconfirm = vi.fn().mockRejectedValue(new Error('Server said no'));
	const screen = await render(ConfirmDialogTestHost, { onconfirm, onerror: () => {} });
	const trigger = screen.getByRole('button', { name: 'Delete account' });

	await trigger.click();
	await screen.getByRole('button', { name: 'Delete permanently' }).click();
	await expect.element(screen.getByRole('alertdialog')).toHaveAttribute('data-failed');
	await screen.getByRole('button', { name: 'Keep account' }).click();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	await trigger.click();

	await expect.element(screen.getByRole('alertdialog')).toBeVisible();
	await expect.element(screen.getByRole('alertdialog')).not.toHaveAttribute('data-failed');
});

test('initialFocus follows the prop when it changes after mount', async () => {
	const screen = await render(ConfirmDialogTestHost);
	const trigger = screen.getByRole('button', { name: 'Delete account' });

	await trigger.click();
	await expect.element(screen.getByRole('button', { name: 'Keep account' })).toHaveFocus();
	await screen.getByRole('button', { name: 'Keep account' }).click();
	await screen.rerender({ initialFocus: 'confirm' });
	await trigger.click();

	await expect.element(screen.getByRole('button', { name: 'Delete permanently' })).toHaveFocus();
});

test('renders no body without children', async () => {
	const screen = await render(ConfirmDialogBareTestHost);

	await screen.getByRole('button', { name: 'Delete account' }).click();

	expect(
		screen.getByRole('alertdialog').element().querySelector('[data-ui-confirm-dialog-body]')
	).toBeNull();
});
