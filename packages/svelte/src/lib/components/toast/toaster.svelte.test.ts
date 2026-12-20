import { afterEach, expect, test, vi } from 'vitest';
import { catchReportedErrors } from '../../test/reported-errors.js';
import { createToaster, toasterInternals } from './toaster.svelte.js';
import type { ToastDismissEvent } from './types.js';

const titles = (store: { toasts: readonly { title?: string }[] }) =>
	store.toasts.map((t) => t.title);

function deferred<Value = string>() {
	let resolve!: (value: Value) => void;
	let reject!: (reason: unknown) => void;
	const promise = new Promise<Value>((res, rej) => ((resolve = res), (reject = rej)));
	return { promise, resolve, reject };
}

afterEach(() => vi.restoreAllMocks());

test('every helper returns the id and opens a toast with its variant', () => {
	const store = createToaster();

	store('Plain');
	store.success('Ok');
	store.info('Info');
	store.warning('Warn');
	const id = store.error('Bad', { id: 'bad' });
	store.loading('Wait');

	expect(id).toBe('bad');
	expect(store.toasts.map((t) => [t.title, t.variant, t.loading])).toEqual([
		['Plain', undefined, undefined],
		['Ok', 'success', undefined],
		['Info', 'info', undefined],
		['Warn', 'warning', undefined],
		['Bad', 'danger', undefined],
		['Wait', undefined, true]
	]);
	expect(new Set(store.toasts.map((t) => t.id)).size).toBe(6);
	expect(new Set(store.toasts.map((t) => t.key)).size).toBe(6);
});

test('custom keeps the content snippet', () => {
	const store = createToaster();
	const content = (() => {}) as never;

	store.custom(content, { title: 'T' });

	expect(store.toasts[0]).toMatchObject({ title: 'T', content });
});

test('stores are separate', () => {
	const first = createToaster();
	const second = createToaster();

	first('A');

	expect(second.toasts).toEqual([]);
});

test('reusing the id of an open toast updates it in place with a new object', () => {
	const store = createToaster();
	store('One', { id: 'x', description: 'kept' });
	const [before] = store.toasts;

	store('Two', { id: 'x' });

	expect(store.toasts).toHaveLength(1);
	expect(store.toasts[0]).not.toBe(before);
	expect(store.toasts[0]).toMatchObject({ title: 'Two', description: 'kept', key: before.key });
});

test('update changes an open toast by id, and ignores unknown ids', () => {
	const store = createToaster();
	store('One', { id: 'x' });

	store.update('x', { title: 'Changed', variant: 'success' });
	store.update('nope', { title: 'Never' });

	expect(store.toasts).toHaveLength(1);
	expect(store.toasts[0]).toMatchObject({ id: 'x', title: 'Changed', variant: 'success' });
});

test('update cannot change the id', () => {
	const store = createToaster();
	store('One', { id: 'x' });

	store.update('x', { id: 'y' });

	expect(store.toasts[0].id).toBe('x');
});

test('with no Toaster, dismiss runs ondismiss once with the api reason and removes the toast', () => {
	const store = createToaster();
	const ondismiss = vi.fn<(event: ToastDismissEvent) => void>();
	store('One', { id: 'x', ondismiss });
	store('Two');

	store.dismiss('x');
	store.dismiss('x');

	expect(ondismiss).toHaveBeenCalledTimes(1);
	expect(ondismiss.mock.calls[0][0]).toMatchObject({ reason: 'api', toast: { id: 'x' } });
	expect(titles(store)).toEqual(['Two']);
});

test('dismiss without an id closes every toast', () => {
	const store = createToaster();
	store('One');
	store('Two');

	store.dismiss();

	expect(store.toasts).toEqual([]);
});

test('with a Toaster attached, a dismissed toast stays closing until it is removed', () => {
	const store = createToaster();
	const internals = toasterInternals(store);
	internals.attach();
	const ondismiss = vi.fn();
	store('One', { id: 'x', ondismiss });
	const key = store.toasts[0].key;

	internals.close(key, 'close');
	internals.close(key, 'timeout');
	store.dismiss('x');

	expect(ondismiss).toHaveBeenCalledTimes(1);
	expect(ondismiss.mock.calls[0][0].reason).toBe('close');
	expect(store.toasts[0].state).toBe('closing');

	internals.remove(key);
	expect(store.toasts).toEqual([]);
});

test('when the last Toaster goes, closing toasts leave and open ones stay', () => {
	const store = createToaster();
	const internals = toasterInternals(store);
	const detachFirst = internals.attach();
	const detachSecond = internals.attach();
	store('Open');
	store('Closing', { id: 'c' });
	store.dismiss('c');

	detachFirst();
	detachFirst();
	expect(titles(store)).toEqual(['Open', 'Closing']);

	detachSecond();
	expect(titles(store)).toEqual(['Open']);
});

test('reusing the id of a closing toast opens a fresh toast that inherits nothing', () => {
	const store = createToaster();
	toasterInternals(store).attach();
	store('Old', { id: 'x', description: 'old', variant: 'success' });
	const old = store.toasts[0];
	store.dismiss('x');

	store('New', { id: 'x' });

	expect(store.toasts).toHaveLength(2);
	expect(store.toasts[0]).toMatchObject({ key: old.key, state: 'closing' });
	expect(store.toasts[1].key).not.toBe(old.key);
	expect(store.toasts[1]).toMatchObject({ id: 'x', title: 'New', state: 'open' });
	expect(store.toasts[1].description).toBeUndefined();
	expect(store.toasts[1].variant).toBeUndefined();
});

test('update does not touch a closing toast', () => {
	const store = createToaster();
	toasterInternals(store).attach();
	store('Old', { id: 'x' });
	store.dismiss('x');

	store.update('x', { title: 'Revived' });

	expect(store.toasts[0]).toMatchObject({ title: 'Old', state: 'closing' });
});

test('a throwing ondismiss is reported and the toast still closes', () => {
	const reported = catchReportedErrors();
	const store = createToaster();
	const failure = new Error('boom');
	store('One', {
		ondismiss: () => {
			throw failure;
		}
	});

	store.dismiss();
	reported.stop();

	expect(reported.errors).toEqual([failure]);
	expect(store.toasts).toEqual([]);
});

test('promise turns one loading toast into success and returns the promise unchanged', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<number>();

	const returned = store.promise(promise, {
		id: 'p',
		loading: 'Saving',
		success: (n) => `Saved ${n}`
	});

	expect(returned).toBe(promise);
	expect(store.toasts[0]).toMatchObject({ id: 'p', title: 'Saving', loading: true });
	const key = store.toasts[0].key;

	resolve(7);
	await expect(returned).resolves.toBe(7);
	await Promise.resolve();

	expect(store.toasts).toHaveLength(1);
	expect(store.toasts[0]).toMatchObject({
		key,
		title: 'Saved 7',
		loading: false,
		variant: 'success'
	});
});

test('promise accepts a function and turns a rejection into an error toast', async () => {
	const store = createToaster();
	const failure = new Error('no');
	const run = vi.fn(() => Promise.reject(failure));

	const returned = store.promise(run, {
		loading: 'Saving',
		error: (reason) => ({ title: (reason as Error).message, description: 'Try again' })
	});

	await expect(returned).rejects.toBe(failure);
	await Promise.resolve();

	expect(run).toHaveBeenCalledTimes(1);
	expect(store.toasts[0]).toMatchObject({
		title: 'no',
		description: 'Try again',
		variant: 'danger',
		loading: false
	});
});

test('promise keeps shared options on every phase and lets loading options add to them', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred();

	store.promise(promise, {
		duration: 9000,
		loading: { title: 'Wait', description: 'busy' },
		success: 'Done'
	});

	expect(store.toasts[0]).toMatchObject({ title: 'Wait', description: 'busy', duration: 9000 });
	resolve('x');
	await promise;
	await Promise.resolve();
	expect(store.toasts[0]).toMatchObject({ title: 'Done', duration: 9000, loading: false });
});

test('an outcome without text dismisses the toast', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred();
	const ondismiss = vi.fn();
	store.promise(promise, { loading: 'Wait', ondismiss });

	resolve('x');
	await promise;
	await Promise.resolve();

	expect(store.toasts).toEqual([]);
	expect(ondismiss).toHaveBeenCalledTimes(1);
});

test('a text function that returns nothing dismisses the toast', async () => {
	const store = createToaster();
	const { promise, reject } = deferred();
	const returned = store.promise(promise, { loading: 'Wait', error: () => undefined });

	reject(new Error('x'));
	await returned.catch(() => {});
	await Promise.resolve();

	expect(store.toasts).toEqual([]);
});

test('a throwing text callback dismisses the toast and reports the error', async () => {
	const reported = catchReportedErrors();
	const store = createToaster();
	const failure = new Error('bad text');
	const { promise, resolve } = deferred();

	store.promise(promise, {
		loading: 'Wait',
		success: () => {
			throw failure;
		}
	});
	resolve('x');
	await promise;
	await Promise.resolve();
	reported.stop();

	expect(store.toasts).toEqual([]);
	expect(reported.errors).toEqual([failure]);
});

test('an update by id while pending is kept, and the outcome then replaces the text', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred();
	store.promise(promise, { id: 'p', loading: 'Wait', success: 'Done' });

	store.update('p', { description: 'half way' });
	expect(store.toasts[0]).toMatchObject({ title: 'Wait', description: 'half way', loading: true });

	resolve('x');
	await promise;
	await Promise.resolve();
	expect(store.toasts[0]).toMatchObject({ title: 'Done', description: 'half way' });
});

test('a toast dismissed while pending is not brought back when the promise settles', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred();
	store.promise(promise, { id: 'p', loading: 'Wait', success: 'Done' });

	store.dismiss('p');
	store.update('p', { title: 'Late update' });
	resolve('x');
	await promise;
	await Promise.resolve();

	expect(store.toasts).toEqual([]);
});

test('a settled promise leaves a toast that reuses the id after a dismissal alone', async () => {
	const store = createToaster();
	toasterInternals(store).attach();
	const { promise, resolve } = deferred();
	store.promise(promise, { id: 'p', loading: 'Wait', success: 'Done' });
	store.dismiss('p');
	store('Mine', { id: 'p' });

	resolve('x');
	await promise;
	await Promise.resolve();

	expect(store.toasts.map((t) => [t.title, t.state])).toEqual([
		['Wait', 'closing'],
		['Mine', 'open']
	]);
});

test('a toaster refuses a store it did not make', () => {
	expect(() => toasterInternals((() => 1) as never)).toThrow('createToaster');
});
