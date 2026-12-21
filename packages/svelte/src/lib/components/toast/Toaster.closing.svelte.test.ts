import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { addStyles } from '../../test/styles.js';
import {
	closingStyles,
	renderToaster,
	settle,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';
import type { ToastOptions } from './types.js';

test.each([
	['close', 'Close'],
	['action', 'Undo'],
	['cancel', 'Not now']
])('the %s button closes with that reason, once', async (reason, name) => {
	const ondismiss = vi.fn();
	const onclick = vi.fn();
	const { screen, store } = await renderToaster();
	const id = store('Saved', {
		action: { label: 'Undo', onclick },
		cancel: { label: 'Not now', onclick },
		ondismiss
	});

	await screen.getByRole('button', { name }).click();
	await settle();

	expect(onclick).toHaveBeenCalledTimes(reason === 'close' ? 0 : 1);
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith({
		toast: expect.objectContaining({ id, state: 'closing' }),
		reason
	});
	expect(toastElements()).toHaveLength(0);
});

test('Escape closes the focused toast and code closes with api', async () => {
	const ondismiss = vi.fn();
	const { store } = await renderToaster();

	store('One', { ondismiss });
	store('Two', { id: 'b', ondismiss });
	await settle();
	toastElement('One').focus();
	await userEvent.keyboard('{Escape}');
	store.dismiss('b');
	await settle();

	expect(ondismiss.mock.calls.map(([event]) => [event.toast.title, event.reason])).toEqual([
		['One', 'escape'],
		['Two', 'api']
	]);
	expect(toastElements()).toHaveLength(0);
});

test('Escape that ends a composition leaves the focused toast open, and the next one closes it', async () => {
	const { store } = await renderToaster();

	store('Saved');
	await settle();
	toastElement('Saved').focus();
	toastElement('Saved').dispatchEvent(
		new KeyboardEvent('keydown', {
			key: 'Escape',
			isComposing: true,
			bubbles: true,
			cancelable: true
		})
	);
	await settle();
	expect(toastElement('Saved')).toHaveAttribute('data-state', 'open');

	await userEvent.keyboard('{Escape}');
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test('preventDefault in onclick keeps the toast open', async () => {
	const ondismiss = vi.fn();
	const { screen, store } = await renderToaster();
	const onclick = (event: MouseEvent) => event.preventDefault();

	store('Saved', {
		action: { label: 'Undo', onclick },
		cancel: { label: 'No', onclick },
		ondismiss
	});
	await screen.getByRole('button', { name: 'Undo' }).click();
	await screen.getByRole('button', { name: 'No' }).click();
	await settle();

	expect(ondismiss).not.toHaveBeenCalled();
	expect(toastElement('Saved')).toHaveAttribute('data-state', 'open');
});

test('dismissible false has no close button and ignores Escape, and closeButton hides it for all', async () => {
	const { screen, store } = await renderToaster();

	store('Fixed', { id: 'a', dismissible: false });
	await settle();
	toastElement('Fixed').focus();
	await userEvent.keyboard('{Escape}');
	await settle();

	expect(toastElement('Fixed')).toHaveAttribute('data-state', 'open');
	expect(toastElement('Fixed')).not.toHaveAttribute('data-dismissible');
	expect(screen.getByRole('button', { name: 'Close' }).elements()).toHaveLength(0);

	store.update('a', { dismissible: true });
	await expect.element(screen.getByRole('button', { name: 'Close' })).toBeVisible();
	await screen.rerender({ toaster: store, closeButton: false });

	expect(screen.getByRole('button', { name: 'Close' }).elements()).toHaveLength(0);
});

test('a closing toast is inert and leaves when its own finite animation ends', async () => {
	addStyles(`${closingStyles}
		@keyframes t-spin { to { rotate: 1turn } }
		[data-ui-toast][data-state=closing] { animation: t-out 60s, t-spin 1s infinite }`);
	const { store } = await renderToaster();

	store('One', { id: 'a' });
	await settle();
	const element = toastElement('One');
	store.dismiss('a');
	await settle();

	expect(element).toHaveAttribute('data-state', 'closing');
	expect(element.inert).toBe(true);

	element
		.getAnimations()
		.find((animation) => (animation as CSSAnimation).animationName === 't-out')!
		.finish();
	await settle();

	expect(store.toasts).toEqual([]);
	expect(toastElements()).toHaveLength(0);
});

test('a closing transition is waited for too', async () => {
	addStyles(
		'[data-ui-toast] { transition: opacity 60s } [data-ui-toast][data-state=closing] { opacity: 0 }'
	);
	const { store } = await renderToaster();

	store('One', { id: 'a' });
	await settle();
	store.dismiss('a');
	await settle();
	expect(toastElements()).toHaveLength(1);

	toastElement('One').getAnimations()[0].finish();
	await settle();

	expect(toastElements()).toHaveLength(0);
});

test.each([
	['cancelled', (element: HTMLElement) => element.getAnimations()[0].cancel()],
	['hidden', (element: HTMLElement) => (element.parentElement!.style.display = 'none')]
])('a closing toast whose animation is %s leaves', async (_, interrupt) => {
	addStyles(closingStyles);
	const { store } = await renderToaster();

	store('One', { id: 'a' });
	await settle();
	store.dismiss('a');
	await settle();
	expect(toastElements()).toHaveLength(1);

	interrupt(toastElement('One'));
	await settle();

	expect(store.toasts).toEqual([]);
});

test.each([
	['infinite', 't-out 1s infinite'],
	['paused', 't-out 1s paused']
])('an %s animation does not keep a closed toast', async (_, animation) => {
	addStyles(`${closingStyles} [data-ui-toast][data-state=closing] { animation: ${animation} }`);
	const { store } = await renderToaster();

	store('One');
	await settle();
	store.dismiss();
	await settle();

	expect(store.toasts).toEqual([]);
});

test('a toast closed while the limit hides it, or before it rendered, leaves at once', async () => {
	addStyles(closingStyles);
	const { store } = await renderToaster({ limit: 1 });

	store('Old', { id: 'old' });
	store('New', { id: 'new' });
	await settle();
	store.dismiss('old');
	await settle();

	expect(toastElements()).toEqual([toastElement('New')]);

	store('Never seen', { id: 'early' });
	store.dismiss('early');
	await settle();

	expect(store.toasts.map((toast) => toast.id)).toEqual(['new']);
	expect(toastElements()).toEqual([toastElement('New')]);
});

test.each([
	['stack', false],
	['stack', true],
	['list', false],
	['list', true]
] as const)(
	'in a %s, toasts the limit hides stay hidden and leave at once when all close (shown before: %s)',
	async (layout, shownBefore) => {
		addStyles(closingStyles);
		const { store } = await renderToaster({ layout, limit: 2 });

		for (const title of ['One', 'Two', 'Three', 'Four']) {
			store(title);
			if (shownBefore) await settle();
		}

		await settle();
		store.dismiss();
		await settle();

		expect(toastElements()).toEqual([toastElement('Three'), toastElement('Four')]);
		expect(toastElements().map((element) => element.hasAttribute('data-hidden'))).toEqual([
			false,
			false
		]);
		expect(document.querySelectorAll('[data-front]')).toHaveLength(1);
	}
);

test.each(['stack', 'list'] as const)(
	'in a %s, a toast keeps its exit when a newer one takes its place under the limit',
	async (layout) => {
		addStyles(closingStyles);
		const { store } = await renderToaster({ layout, limit: 1 });

		store('Old', { id: 'old' });
		await settle();
		store.dismiss('old');
		store('New');
		await settle();

		expect(toastElement('Old')).not.toHaveAttribute('data-hidden');
		expect(toastElement('Old').getAnimations()).toHaveLength(1);
	}
);

test('ondismiss and onclick may call the store again', async () => {
	const { screen, store } = await renderToaster();
	const ondismiss: ToastOptions['ondismiss'] = vi.fn(({ toast }) => {
		store.dismiss(toast.id);
		store('Follow-up', { id: toast.id });
	});

	store('First', {
		id: 'a',
		action: { label: 'Undo', onclick: () => store.dismiss('a') },
		ondismiss
	});
	await screen.getByRole('button', { name: 'Undo' }).click();
	await settle();

	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'api' }));
	expect(toastElements()).toEqual([toastElement('Follow-up')]);
	expect(toastElement('Follow-up')).toHaveAttribute('data-state', 'open');
});

test('no button of a toast submits a form around the toaster', async () => {
	const onformsubmit = vi.fn();
	const onclick = (event: MouseEvent) => void (event.currentTarget as HTMLElement).blur();
	const { screen, store } = await renderToaster({ onformsubmit });

	for (const name of ['Undo', 'No', 'Close']) {
		store('Saved', {
			id: 'a',
			action: { label: 'Undo', onclick },
			cancel: { label: 'No', onclick }
		});
		await screen.getByRole('button', { name }).click();
		await settle();
	}

	expect(rootForm()).not.toBeNull();
	expect(onformsubmit).not.toHaveBeenCalled();
});

const rootForm = () => document.querySelector('form [data-ui-toaster]');
