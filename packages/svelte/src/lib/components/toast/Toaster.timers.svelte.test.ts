import { expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { addStyles } from '../../test/styles.js';
import {
	closeButton,
	closingStyles,
	fakeTimers,
	pageField,
	pass,
	renderToaster,
	rootElement,
	settle,
	swallowFocusout,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';

function setPageHidden(hidden: boolean): void {
	vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
	onTestFinished(() => void vi.restoreAllMocks());
	document.dispatchEvent(new Event('visibilitychange'));
}

test('a toast closes after the duration of the toaster, its own, or the default', async () => {
	await fakeTimers();
	const ondismiss = vi.fn();
	const { screen, store } = await renderToaster();

	store('Default', { ondismiss });
	store('Own', { duration: 1000 });
	store('Stays', { duration: Infinity });
	await settle();
	await pass(1000);
	expect(toastElement('Own')).toBeUndefined();
	await pass(2999);
	expect(toastElement('Default')).toBeDefined();
	await pass(1);
	expect(toastElement('Default')).toBeUndefined();
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'timeout' }));

	await screen.rerender({ toaster: store, duration: 50 });
	store('Short');
	await settle();
	await pass(50);

	expect(toastElements()).toEqual([toastElement('Stays')]);
});

test('a loading toast and one with an action stay, unless the action has a duration', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ limit: 5 });
	const action = { label: 'Undo' };

	store.loading('Loading', { duration: 10 });
	store('Action', { action });
	store('Timed', { action, duration: 10 });
	await settle();
	await pass(100_000);

	expect(toastElements()).toEqual([toastElement('Loading'), toastElement('Action')]);
});

test('an update restarts the timer, and settling a loading toast starts it', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ duration: 1000 });

	store('One', { id: 'a' });
	store.loading('Two', { id: 'b' });
	await settle();
	await pass(900);
	store.update('a', { title: 'One again' });
	store.success('Done', { id: 'b' });
	await settle();
	await pass(900);
	expect(toastElements()).toHaveLength(2);
	await pass(100);

	expect(toastElements()).toHaveLength(0);
});

test('a saved toast that reuses the toast of a failed save with a Retry action times out', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ duration: 1000 });
	const error = { title: 'Failed', action: { label: 'Retry' } };

	await store.promise(Promise.reject(new Error('no')), { id: 's', error }).catch(() => {});
	await settle();
	await pass(5000);
	expect(toastElements()).toEqual([toastElement('Failed')]);
	await store.promise(Promise.resolve(), { id: 's', loading: 'Saving', success: 'Saved' });
	await settle();
	expect(toastElements()).toEqual([toastElement('Saved')]);
	await pass(1000);

	expect(toastElements()).toHaveLength(0);
});

test('hovering one toast holds every timer, which go on with the time left', async () => {
	await fakeTimers();
	const { screen, store } = await renderToaster({ duration: 60_000, layout: 'list' });

	store('One');
	store('Two');
	await settle();
	await pass(30_000);
	await userEvent.hover(toastElement('One'));
	await pass(200_000);
	expect(toastElements()).toHaveLength(2);

	await userEvent.hover(pageField(screen));
	await pass(10_000);
	expect(toastElements()).toHaveLength(2);
	await pass(20_000);

	expect(toastElements()).toHaveLength(0);
});

test('focus inside a toast holds the timers until it leaves', async () => {
	await fakeTimers();
	const { screen, store } = await renderToaster({ duration: 1000 });

	store('One');
	await settle();
	closeButton('One').focus();
	await pass(5000);
	expect(toastElements()).toHaveLength(1);

	pageField(screen).focus();
	await settle();
	await pass(1000);

	expect(toastElements()).toHaveLength(0);
});

test('a hidden page holds the timers, also when it was hidden before the toaster mounted', async () => {
	await fakeTimers();
	setPageHidden(true);
	const { store } = await renderToaster({ duration: 1000 });

	store('One');
	await settle();
	await pass(5000);
	expect(toastElements()).toHaveLength(1);

	setPageHidden(false);
	await settle();
	await pass(1000);

	expect(toastElements()).toHaveLength(0);
});

test('a toast beyond the limit keeps its time until it shows again', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ limit: 1, duration: 1000 });

	store('Old');
	await settle();
	await pass(600);
	store('New');
	await settle();
	await pass(1000);
	expect(toastElements()).toEqual([toastElement('Old')]);
	await pass(399);
	expect(toastElements()).toHaveLength(1);
	await pass(1);

	expect(toastElements()).toHaveLength(0);
});

test('a toast closed by a click under the pointer does not hold the others', async () => {
	await fakeTimers();
	const { screen, store } = await renderToaster({ duration: 60_000, layout: 'list' });

	store('One');
	store('Two');
	await settle();
	await screen.getByRole('button', { name: 'Close' }).first().click();
	await settle();
	expect(toastElements()).toEqual([toastElement('Two')]);
	await pass(60_000);

	expect(toastElements()).toHaveLength(0);
});

test.each(['closes', 'hides'])(
	'a hovered toast that the toaster %s without a leave event does not hold the others',
	async (how) => {
		await fakeTimers();
		const { store } = await renderToaster({ duration: 1000, limit: how === 'hides' ? 1 : 3 });

		store('One', { id: 'a' });
		await settle();
		toastElement('One').dispatchEvent(new PointerEvent('pointerenter'));
		await pass(2000);
		expect(toastElements()).toHaveLength(1);
		store('Two');
		if (how === 'closes') store.dismiss('a');

		await settle();
		await pass(1000);
		expect(toastElement('Two')).toBeUndefined();
		await pass(1000);

		expect(toastElements()).toHaveLength(0);
	}
);

test('a focused toast that closes without a blur event neither holds nor focuses the next one', async () => {
	await fakeTimers();
	const { store } = await renderToaster({ duration: 1000 });

	swallowFocusout();
	store('One', { id: 'a' });
	await settle();
	toastElement('One').focus();
	store.dismiss('a');
	await settle();
	store('Two');
	await settle();
	expect(document.activeElement).toBe(document.body);
	await pass(1000);

	expect(toastElements()).toHaveLength(0);
});

test('a closing toast has no timer left while it plays its exit', async () => {
	await fakeTimers();
	addStyles(closingStyles);
	const { store } = await renderToaster({ duration: 10_000 });

	store('One');
	await settle();
	await pass(100);
	await pass(1000);
	expect(vi.getTimerCount()).toBe(1);
	store.dismiss();
	await settle();

	expect(toastElements()).toHaveLength(1);
	expect(vi.getTimerCount()).toBe(0);
});

test('unmounting the toaster leaves no timer or listener behind', async () => {
	await fakeTimers();
	const added = vi.spyOn(document, 'addEventListener');
	const removed = vi.spyOn(document, 'removeEventListener');
	onTestFinished(() => void vi.restoreAllMocks());
	const { screen, store } = await renderToaster();
	const ondismiss = vi.fn();

	store('One', { ondismiss });
	await settle();
	expect(vi.getTimerCount()).toBeGreaterThan(0);
	await screen.unmount();

	const own = added.mock.calls.filter(([type]) => ['visibilitychange', 'keydown'].includes(type));
	const left = own.filter(
		([type, listener, options]) =>
			!(options as AddEventListenerOptions)?.signal?.aborted &&
			!removed.mock.calls.some((call) => call[0] === type && call[1] === listener)
	);

	expect(own.some(([type]) => type === 'visibilitychange')).toBe(true);
	expect(left).toEqual([]);
	expect(vi.getTimerCount()).toBe(0);
	await pass(10_000);
	expect(ondismiss).not.toHaveBeenCalled();
	expect(rootElement()).toBeNull();
});
