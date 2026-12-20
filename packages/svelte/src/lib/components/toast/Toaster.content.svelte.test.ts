import { createRawSnippet } from 'svelte';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	fakeTimers,
	pass,
	recordAnnouncements,
	renderToaster,
	settle,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';
import type { ToastItemState } from './types.js';

const markup = (html: string) => createRawSnippet(() => ({ render: () => html }));

test("a toast's own content and icon win over the snippets, and its title is announced", async () => {
	await fakeTimers();
	const texts = recordAnnouncements();
	const { store } = await renderToaster({ withItem: true, withIcon: true });

	store.custom(markup('<b>Custom</b>'), { title: 'Spoken', icon: markup('<i>own</i>') });
	await settle();
	await pass(100);

	expect(toastElement('Custom').querySelector('[data-ui-toast-content]')?.textContent).toBe(
		'Custom'
	);
	expect(toastElement('Custom').querySelector('[data-ui-toast-icon]')?.textContent).toBe('own');
	expect(texts).toEqual(['polite: Spoken']);
});

test('content gets the toast and a dismiss function', async () => {
	const { store } = await renderToaster();
	const content = createRawSnippet<[ToastItemState]>((state) => ({
		render: () => `<button type="button">Hide ${state().toast.id}</button>`,
		setup: (button) => button.addEventListener('click', () => state().dismiss())
	}));

	store.custom(content, { id: 'a' });
	await settle();
	toastElement('Hide a').querySelector('button')!.click();
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test('Escape closes an open popover inside a toast before the toast', async () => {
	const { store } = await renderToaster();

	store.custom(markup('<div><button type="button">More</button><p popover="auto">Menu</p></div>'));
	await settle();
	const popover = toastElement('Menu').querySelector('p')!;
	toastElement('Menu').querySelector('button')!.focus();
	popover.showPopover();
	await userEvent.keyboard('{Escape}');
	await settle();

	expect(popover.matches(':popover-open')).toBe(false);
	expect(toastElement('Menu')).toHaveAttribute('data-state', 'open');

	await userEvent.keyboard('{Escape}');
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test('an open manual popover inside a toast does not take Escape', async () => {
	const { store } = await renderToaster();

	store.custom(
		markup('<div><button type="button">More</button><p popover="manual">Menu</p></div>')
	);
	await settle();
	const popover = toastElement('Menu').querySelector('p')!;
	toastElement('Menu').querySelector('button')!.focus();
	popover.showPopover();
	expect(popover.matches(':popover-open')).toBe(true);
	await userEvent.keyboard('{Escape}');
	await settle();

	expect(toastElements()).toHaveLength(0);
});
