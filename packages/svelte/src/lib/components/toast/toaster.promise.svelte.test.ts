import { expect, test, vi } from 'vitest';
import { catchReportedErrors } from '../../test/reported-errors.js';
import { createToaster, toasterInternals } from './toaster.svelte.js';

function deferred<Value = string>() {
	let resolve!: (value: Value) => void;
	let reject!: (reason: unknown) => void;
	const promise = new Promise<Value>((res, rej) => ((resolve = res), (reject = rej)));
	return { promise, resolve, reject };
}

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
	expect(store.toasts[0].description).toBeUndefined();
});

test('options given only for loading go when the promise settles, falling back to shared ones', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred();

	store.promise(promise, {
		description: 'shared',
		loading: { title: 'Wait', description: 'busy', variant: 'info', duration: 99 },
		success: 'Done'
	});
	expect(store.toasts[0]).toMatchObject({ description: 'busy', variant: 'info', duration: 99 });

	resolve('x');
	await promise;
	await Promise.resolve();

	expect(store.toasts[0]).toMatchObject({
		title: 'Done',
		description: 'shared',
		variant: 'success'
	});
	expect(store.toasts[0].duration).toBeUndefined();
});

test('a loading option changed by update while pending is kept', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred();
	store.promise(promise, {
		id: 'p',
		loading: { title: 'Wait', description: 'busy' },
		success: 'Done'
	});

	store.update('p', { description: 'changed' });
	resolve('x');
	await promise;
	await Promise.resolve();

	expect(store.toasts[0]).toMatchObject({ title: 'Done', description: 'changed' });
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
