import { expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { press } from '../../test/press.js';
import {
	closeButton,
	fakeTimers,
	pass,
	recordAnnouncements,
	renderToaster,
	rootElement,
	settle,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';

const dialogs = () => [...document.querySelectorAll('dialog')];

/** Opens an empty modal dialog that no component owns, until the test ends. */
function openNativeDialog(): HTMLDialogElement {
	const dialog = document.createElement('dialog');

	document.body.append(dialog);
	onTestFinished(() => dialog.remove());
	dialog.showModal();

	return dialog;
}

function expectOnTop(element: HTMLElement): void {
	const box = element.getBoundingClientRect();

	expect(element.contains(document.elementFromPoint(box.left + 2, box.top + 2))).toBe(true);
}

test.each(['before', 'after'])('a toast opened %s the dialog is usable above it', async (when) => {
	const ondismiss = vi.fn();
	const { screen, store } = await renderToaster();
	const open = () => store('Saved', { id: 'a', ondismiss });

	if (when === 'before') open();

	press(screen, 'Open outer');
	await settle();
	if (when === 'after') open();

	await settle();

	expect(dialogs()[0].contains(rootElement())).toBe(true);
	expectOnTop(toastElement('Saved'));
	await screen.getByRole('button', { name: 'Close', exact: true }).click();
	await settle();

	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'close' }));
	expect(dialogs()[0].open).toBe(true);
});

test.each([true, false])(
	'Escape on a toast leaves the dialog open (dismissible: %s)',
	async (dismissible) => {
		const { screen, store } = await renderToaster();

		press(screen, 'Open outer');
		await settle();
		const field = screen.getByLabelText('Outer field').element() as HTMLElement;
		field.focus();
		store('Saved', { dismissible });
		await settle();
		await userEvent.keyboard('{F8}');
		expect(document.activeElement).toBe(toastElement('Saved'));
		await userEvent.keyboard('{Escape}');
		await settle();

		expect(dialogs()[0].open).toBe(true);
		expect(toastElements()).toHaveLength(dismissible ? 0 : 1);
		if (!dismissible) return;

		expect(document.activeElement).toBe(field);
		await userEvent.keyboard('{Escape}');
		await settle();

		expect(dialogs()[0].open).toBe(false);
	}
);

test('a click beside the toasts still reaches the dialog behind them', async () => {
	const { screen, store } = await renderToaster();

	press(screen, 'Open outer');
	store('Saved');
	await settle();
	const box = toastElement('Saved').getBoundingClientRect();

	expect(document.elementFromPoint(box.left - 20, box.top + 2)).toBe(dialogs()[0]);
});

test('moving through nested dialogs and back announces once, keeps the timer and the element', async () => {
	await fakeTimers();
	const texts = recordAnnouncements();
	const { screen, store } = await renderToaster({ duration: 1000 });
	const place = document.querySelector('[data-ui-toaster-place]')!;

	store('Saved');
	await settle();
	await pass(100);
	const element = toastElement('Saved');
	press(screen, 'Open outer');
	await settle();
	press(screen, 'Open inner');
	await settle();
	expect(dialogs()[1].contains(rootElement())).toBe(true);
	expectOnTop(element);
	await pass(400);
	press(screen, 'Close inner');
	await settle();
	expect(dialogs()[0].contains(rootElement())).toBe(true);
	press(screen, 'Close outer');
	await settle();
	expect(rootElement().parentElement).toBe(place);
	await pass(499);

	expect(toastElements()).toEqual([element]);
	expect(texts).toEqual(['polite: Saved']);
	await pass(1);
	expect(toastElements()).toHaveLength(0);
});

test.each([true, false])(
	'focus and its hold survive the dialog being removed (moveBefore: %s)',
	async (supported) => {
		if (!supported) {
			const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'moveBefore')!;

			Reflect.deleteProperty(Element.prototype, 'moveBefore');
			onTestFinished(() => void Object.defineProperty(Element.prototype, 'moveBefore', descriptor));
		}

		await fakeTimers();
		const { store } = await renderToaster({ duration: 1000 });
		const dialog = openNativeDialog();

		store('Saved');
		await settle();
		const button = closeButton('Saved');
		button.focus();
		dialog.remove();
		await settle();
		await pass(5000);

		expect(document.activeElement).toBe(button);
		button.blur();
		await settle();
		await pass(1000);

		expect(toastElements()).toHaveLength(0);
	}
);

test('unmounting while a dialog is open takes the moved toaster with it', async () => {
	const { store, screen } = await renderToaster();
	const dialog = openNativeDialog();

	store('Saved');
	await settle();
	expect(dialog.contains(rootElement())).toBe(true);
	await screen.unmount();

	expect(rootElement()).toBeNull();
	expect(dialog.childNodes).toHaveLength(0);
});

test('without the Popover API the toaster stays a fixed layer in its place', async () => {
	const { showPopover } = HTMLElement.prototype;

	Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
	onTestFinished(() => void (HTMLElement.prototype.showPopover = showPopover));
	const { store } = await renderToaster();

	store('Saved');
	await settle();

	expect(rootElement()).not.toHaveAttribute('popover');
	expect(getComputedStyle(rootElement()).position).toBe('fixed');
	expectOnTop(toastElement('Saved'));
});
