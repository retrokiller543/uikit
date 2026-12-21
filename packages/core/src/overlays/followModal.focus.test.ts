import { afterEach, expect, test } from 'vitest';
import {
	addHost,
	addPlace,
	cleanUp,
	cleanups,
	follow,
	openModal,
	settle,
	withoutMoveBefore
} from './followModal.fixtures.js';

afterEach(cleanUp);

function addAutofocus(host: HTMLElement): void {
	const input = document.createElement('input');

	input.autofocus = true;
	host.append(input);
}

const leaveCases = [
	{ leave: 'remove', supported: true },
	{ leave: 'remove', supported: false },
	{ leave: 'close', supported: true },
	{ leave: 'close', supported: false }
] as const;

/** Opens a modal, waits for the host to move into it and focuses the host's button. */
async function focusInModal(button: HTMLElement): Promise<HTMLDialogElement> {
	const dialog = openModal();

	await settle();
	button.focus();

	return dialog;
}

/** Focuses a new opener, opens a modal from it and moves focus to the host's button. */
async function openFromFocusedOpener(button: HTMLElement) {
	const opener = document.createElement('button');

	document.body.append(opener);
	opener.focus();

	return { opener, dialog: await focusInModal(button) };
}

test.each(leaveCases)(
	'keeps focus across a move ($leave, moveBefore: $supported)',
	async (options) => {
		if (!options.supported) withoutMoveBefore();

		const { place, host, button } = addHost();
		const dialog = await focusInModal(button);

		dialog[options.leave]();
		await settle();

		expect(host.parentNode).toBe(place);
		expect(document.activeElement).toBe(button);
	}
);

test('lets a closing modal return focus to its opener', async () => {
	const { button } = addHost();
	const { opener, dialog } = await openFromFocusedOpener(button);

	dialog.close();
	await settle();

	expect(document.activeElement).toBe(opener);
});

test('does not take focus from an element whose focus event it never saw', async () => {
	const { button } = addHost();
	const { opener, dialog } = await openFromFocusedOpener(button);
	const hide = (event: Event) => event.target === opener && event.stopImmediatePropagation();

	window.addEventListener('focusin', hide, true);
	cleanups.push(() => window.removeEventListener('focusin', hide, true));
	dialog.close();
	await settle();

	expect(document.activeElement).toBe(opener);
});

test('keeps focus when cleanup runs right after its modal was removed', async () => {
	const { button, cleanup } = addHost();
	const dialog = openModal();
	await settle();
	button.focus();
	dialog.remove();
	cleanup();

	expect(document.activeElement).toBe(button);
});

test('does not take focus back while the host stays where it is', async () => {
	const { button } = addHost();
	button.focus();
	button.blur();
	document.body.append(document.createElement('p'));
	await settle();

	expect(document.activeElement).toBe(document.body);
});

test.each(leaveCases)(
	'does not focus what was blurred before ($leave, moveBefore: $supported)',
	async (options) => {
		if (!options.supported) withoutMoveBefore();

		const { place, host, button } = addHost();
		const dialog = await focusInModal(button);

		button.blur();
		await settle();
		dialog[options.leave]();
		await settle();

		expect(host.parentNode).toBe(place);
		expect(document.activeElement).toBe(document.body);
	}
);

test('does not focus what was blurred in the same task as its modal closed', async () => {
	const { button } = addHost();
	const dialog = openModal();
	await settle();
	button.focus();
	button.blur();
	dialog.close();
	await settle();

	expect(document.activeElement).toBe(document.body);
});

test('does not focus what was blurred in the same task as another host mounted', () => {
	const { button } = addHost();
	button.focus();
	button.blur();
	addHost();

	expect(document.activeElement).toBe(document.body);
});

test('keeps focus on an element focused right after another was blurred', async () => {
	const { host, button } = addHost();
	const other = document.createElement('button');
	host.append(other);
	const dialog = openModal();
	await settle();
	button.focus();
	button.blur();
	other.focus();
	await settle();
	dialog.remove();
	await settle();

	expect(document.activeElement).toBe(other);
});

test('keeps focus across a move after the window lost and regained focus', async () => {
	const { button } = addHost();
	const dialog = openModal();
	await settle();
	button.focus();
	button.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
	await settle();
	dialog.remove();
	await settle();

	expect(document.activeElement).toBe(button);
});

test('keeps focus across two moves without moveBefore', async () => {
	withoutMoveBefore();

	const { button } = addHost();
	const outer = openModal();
	const inner = openModal();
	await settle();
	button.focus();
	inner.remove();
	await settle();
	expect(document.activeElement).toBe(button);

	outer.remove();
	await settle();

	expect(document.activeElement).toBe(button);
});

test.each([false, true])('a modal that opens takes focus (autofocus in host: %s)', async (auto) => {
	const { host, button } = addHost();
	if (auto) addAutofocus(host);

	button.focus();

	const dialog = openModal();
	const inside = dialog.querySelector('button');

	expect(document.activeElement).toBe(inside);
	await settle();

	expect(host.parentNode).toBe(dialog);
	expect(document.activeElement).toBe(inside);
});

test('showing a host with autofocus leaves focus on the page, or on nothing', async () => {
	const first = addPlace();
	addAutofocus(first.host);
	follow(first.host);
	expect(document.activeElement).toBe(document.body);

	const opener = document.createElement('button');
	document.body.append(opener);
	opener.focus();
	const second = addPlace();
	addAutofocus(second.host);
	follow(second.host);

	expect(document.activeElement).toBe(opener);
});

test('gives focus back to the host that lost it, past another one with autofocus', async () => {
	const first = addHost();
	const second = addHost();
	addAutofocus(first.host);
	const dialog = openModal();
	await settle();
	second.button.focus();
	dialog.remove();
	await settle();

	expect(document.activeElement).toBe(second.button);
});
