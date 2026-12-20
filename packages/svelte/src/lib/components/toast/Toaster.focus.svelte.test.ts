import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	fakeTimers,
	pass,
	renderToaster,
	settle,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';

type Screen = Awaited<ReturnType<typeof renderToaster>>['screen'];

function focusField(screen: Screen): HTMLElement {
	const field = screen.getByLabelText('Page field').element() as HTMLElement;

	field.focus();

	return field;
}

test('F8 focuses the newest toast from an input, and closing them returns focus there', async () => {
	const { screen, store } = await renderToaster();
	const field = focusField(screen);

	store('One');
	store('Two');
	await settle();
	await userEvent.keyboard('{F8}');
	expect(document.activeElement).toBe(toastElement('Two'));

	await userEvent.keyboard('{Escape}');
	await settle();
	expect(document.activeElement).toBe(toastElement('One'));

	await userEvent.keyboard('{Escape}');
	await settle();
	expect(document.activeElement).toBe(field);
});

test('focus goes to the toast after the closed one when there is one', async () => {
	const { store } = await renderToaster({ limit: 4 });

	for (const title of ['One', 'Two', 'Three', 'Four']) store(title);
	await settle();
	toastElement('Two').querySelector<HTMLElement>('[data-ui-toast-close]')!.focus();
	await userEvent.keyboard('{Enter}');
	await settle();

	expect(document.activeElement).toBe(toastElement('Three'));
});

test('focus that moved within the toast still goes back to where it was', async () => {
	const { screen, store } = await renderToaster();
	const field = focusField(screen);

	store('One');
	await settle();
	await userEvent.keyboard('{F8}');
	await userEvent.keyboard('{Tab}');
	await userEvent.keyboard('{Enter}');
	await settle();

	expect(toastElements()).toHaveLength(0);
	expect(document.activeElement).toBe(field);
});

test('closing leaves focus where ondismiss put it', async () => {
	const { screen, store } = await renderToaster();
	const field = screen.getByLabelText('Page field').element() as HTMLElement;

	store('One');
	store('Two', { ondismiss: () => field.focus() });
	await settle();
	await userEvent.keyboard('{F8}');
	await userEvent.keyboard('{Escape}');
	await settle();

	expect(document.activeElement).toBe(field);
});

test('the hotkey can be changed and turned off, and is left alone without toasts', async () => {
	const { screen, store } = await renderToaster({ hotkey: 'alt+n' });
	const field = focusField(screen);
	const press = (init: KeyboardEventInit) =>
		field.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));

	expect(press({ key: 'n', altKey: true })).toBe(true);
	store('One');
	await settle();
	press({ key: 'F8' });
	expect(document.activeElement).toBe(field);
	expect(press({ key: 'n', altKey: true })).toBe(false);
	expect(document.activeElement).toBe(toastElement('One'));

	field.focus();
	await screen.rerender({ toaster: store, hotkey: null });
	press({ key: 'n', altKey: true });

	expect(document.activeElement).toBe(field);
});

test('a focused toast that the limit hides passes focus on', async () => {
	const { store } = await renderToaster({ limit: 1 });

	store('One');
	await settle();
	toastElement('One').focus();
	store('Two');
	await settle();

	expect(document.activeElement).toBe(toastElement('Two'));
});

test('closing takes no focus from what the action focused, nor when no toast had it', async () => {
	const { screen, store } = await renderToaster();
	const field = screen.getByLabelText('Page field').element() as HTMLElement;

	store('One', { action: { label: 'Edit', onclick: () => field.focus() } });
	store('Two', { id: 'b' });
	await screen.getByRole('button', { name: 'Edit' }).click();
	await settle();
	expect(document.activeElement).toBe(field);

	store('Three');
	store.dismiss('b');
	await settle();

	expect(document.activeElement).toBe(field);
});

test('focus does not go back to where the user left on purpose', async () => {
	const { screen, store } = await renderToaster();
	const field = focusField(screen);

	store('One');
	await settle();
	await userEvent.keyboard('{F8}');
	(document.activeElement as HTMLElement).blur();
	await settle();
	toastElement('One').focus();
	await userEvent.keyboard('{Escape}');
	await settle();

	expect(toastElements()).toHaveLength(0);
	expect(document.activeElement).not.toBe(field);
});

test('closing with the keyboard holds the timers of the toast that gets focus', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ duration: 60_000 });

	store('One');
	store('Two');
	await settle();
	await userEvent.keyboard('{F8}');
	await userEvent.keyboard('{Escape}');
	await settle();
	await pass(200_000);

	expect(document.activeElement).toBe(toastElement('One'));
});
