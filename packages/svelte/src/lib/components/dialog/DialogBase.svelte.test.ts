import { expect, onTestFinished, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import DialogBase from './DialogBase.svelte';

/** A focusable button beside the component, removed when the test ends. */
function outsideButton(name: string): HTMLButtonElement {
	const button = document.createElement('button');

	button.textContent = name;
	document.body.append(button);
	onTestFinished(() => button.remove());

	return button;
}

test('a label without a title names the dialog and renders no header', async () => {
	const screen = await render(DialogBase, { kind: 'dialog', label: 'Navigation', open: true });
	const dialog = screen.getByRole('dialog', { name: 'Navigation' });

	await expect.element(dialog).toHaveAttribute('aria-label', 'Navigation');
	expect(dialog.element().hasAttribute('aria-labelledby')).toBe(false);
	expect(
		dialog.element().querySelector('header, [data-ui-dialog-header], [data-ui-dialog-title]')
	).toBeNull();
	expectContract(dialog.element(), 'dialog');
});

test('a title names the dialog from its header, and wins over a label', async () => {
	const screen = await render(DialogBase, {
		kind: 'dialog',
		title: 'Edit account',
		label: 'Navigation',
		open: true
	});
	const dialog = screen.getByRole('dialog', { name: 'Edit account' });
	const title = screen.getByRole('heading', { name: 'Edit account' });

	await expect.element(dialog).toHaveAttribute('aria-labelledby', title.element().id);
	expect(dialog.element().hasAttribute('aria-label')).toBe(false);
	expect(dialog.element().querySelector('[data-ui-dialog-header]')).not.toBeNull();
	await expect.element(title).toHaveAttribute('data-ui-dialog-title');
	expectContract(dialog.element(), 'dialog');
});

test('returns focus to returnFocusTo instead of the element focused when it opened', async () => {
	const opener = outsideButton('Opener');
	const focused = outsideButton('Focused');
	const screen = await render(DialogBase, {
		kind: 'dialog',
		label: 'Navigation',
		returnFocusTo: opener,
		open: false
	});

	focused.focus();
	await screen.rerender({ open: true });
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await screen.rerender({ open: false });

	await expect.element(opener).toHaveFocus();
});
