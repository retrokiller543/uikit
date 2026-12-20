import { expect, test, vi } from 'vitest';
import { deferred } from '../../test/deferred.js';
import { catchReportedErrors } from '../../test/reported-errors.js';
import { createToaster, toasterInternals } from './store.svelte.js';

/** Runs what settles the promise, and waits until the store has followed it. */
async function settled(promise: Promise<unknown>, settle: () => void): Promise<void> {
	settle();
	await promise.catch(() => {});
	await Promise.resolve();
}

test('promise turns one loading toast into success and returns its result', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<number>();

	const returned = store.promise(promise, {
		id: 'p',
		loading: 'Saving',
		success: (n) => `Saved ${n}`
	});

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
	const { promise, resolve } = deferred<string>();

	store.promise(promise, {
		duration: 9000,
		loading: { title: 'Wait', description: 'busy' },
		success: 'Done'
	});

	expect(store.toasts[0]).toMatchObject({ title: 'Wait', description: 'busy', duration: 9000 });
	await settled(promise, () => resolve('x'));
	expect(store.toasts[0]).toMatchObject({ title: 'Done', duration: 9000, loading: false });
	expect(store.toasts[0].description).toBeUndefined();
});

test('options given only for loading go when the promise settles, falling back to shared ones', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();

	store.promise(promise, {
		description: 'shared',
		loading: { title: 'Wait', description: 'busy', variant: 'info', duration: 99 },
		success: 'Done'
	});
	expect(store.toasts[0]).toMatchObject({ description: 'busy', variant: 'info', duration: 99 });

	await settled(promise, () => resolve('x'));

	expect(store.toasts[0]).toMatchObject({
		title: 'Done',
		description: 'shared',
		variant: 'success'
	});
	expect(store.toasts[0].duration).toBeUndefined();
});

test('a loading option changed by update while pending is kept', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	store.promise(promise, {
		id: 'p',
		loading: { title: 'Wait', description: 'busy' },
		success: 'Done'
	});

	store.update('p', { description: 'changed' });
	await settled(promise, () => resolve('x'));

	expect(store.toasts[0]).toMatchObject({ title: 'Done', description: 'changed' });
});

test('an outcome without text dismisses the toast', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	const ondismiss = vi.fn();
	store.promise(promise, { loading: 'Wait', ondismiss });

	await settled(promise, () => resolve('x'));

	expect(store.toasts).toEqual([]);
	expect(ondismiss).toHaveBeenCalledTimes(1);
});

test('a text function that returns nothing dismisses the toast', async () => {
	const store = createToaster();
	const { promise, reject } = deferred<string>();
	const returned = store.promise(promise, { loading: 'Wait', error: () => undefined });

	await settled(returned, () => reject(new Error('x')));

	expect(store.toasts).toEqual([]);
});

test('a throwing text callback dismisses the toast and reports the error', async () => {
	const reported = catchReportedErrors();
	const store = createToaster();
	const failure = new Error('bad text');
	const { promise, resolve } = deferred<string>();

	store.promise(promise, {
		loading: 'Wait',
		success: () => {
			throw failure;
		}
	});
	await settled(promise, () => resolve('x'));
	reported.stop();

	expect(store.toasts).toEqual([]);
	expect(reported.errors).toEqual([failure]);
});

test('an update by id while pending is kept, and the outcome then replaces the text', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	store.promise(promise, { id: 'p', loading: 'Wait', success: 'Done' });

	store.update('p', { description: 'half way' });
	expect(store.toasts[0]).toMatchObject({ title: 'Wait', description: 'half way', loading: true });

	await settled(promise, () => resolve('x'));
	expect(store.toasts[0]).toMatchObject({ title: 'Done', description: 'half way' });
});

test('a toast dismissed while pending is not brought back when the promise settles', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	store.promise(promise, { id: 'p', loading: 'Wait', success: 'Done' });

	store.dismiss('p');
	store.update('p', { title: 'Late update' });
	await settled(promise, () => resolve('x'));

	expect(store.toasts).toEqual([]);
});

test('a settled promise leaves a toast that reuses the id after a dismissal alone', async () => {
	const store = createToaster();
	toasterInternals(store).attach();
	const { promise, resolve } = deferred<string>();
	store.promise(promise, { id: 'p', loading: 'Wait', success: 'Done' });
	store.dismiss('p');
	store('Mine', { id: 'p' });

	await settled(promise, () => resolve('x'));

	expect(store.toasts.map((t) => [t.title, t.state])).toEqual([
		['Wait', 'closing'],
		['Mine', 'open']
	]);
});

test.each([
	['a string', ''],
	['a function that returns one', () => '']
])('an empty outcome text, as %s, dismisses the toast', async (_, success) => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	store.promise(promise, { loading: 'Wait', success });

	await settled(promise, () => resolve('x'));

	expect(store.toasts).toEqual([]);
});

test('the latest promise with an id owns the toast when the older one settles first', async () => {
	const store = createToaster();
	const older = deferred<string>();
	const latest = deferred<string>();
	const first = store.promise(older.promise, { id: 'p', loading: 'One', success: 'One done' });
	const second = store.promise(latest.promise, {
		id: 'p',
		loading: 'Two',
		success: 'Two done',
		error: 'Two failed'
	});

	await settled(first, () => older.resolve('x'));
	expect(store.toasts).toHaveLength(1);
	expect(store.toasts[0]).toMatchObject({ title: 'Two', loading: true });

	await settled(second, () => latest.reject(new Error('no')));

	expect(store.toasts[0]).toMatchObject({ title: 'Two failed', loading: false, variant: 'danger' });
});

test('an older promise that settles last leaves the outcome of the latest one', async () => {
	const store = createToaster();
	const older = deferred<string>();
	const latest = deferred<string>();
	const first = store.promise(older.promise, { id: 'p', loading: 'One', error: 'One failed' });
	const second = store.promise(latest.promise, { id: 'p', loading: 'Two', success: 'Two done' });

	await settled(second, () => latest.resolve('x'));
	await settled(first, () => older.reject(new Error('no')));

	expect(store.toasts).toHaveLength(1);
	expect(store.toasts[0]).toMatchObject({ title: 'Two done', variant: 'success' });
});

test('a promise whose text callback starts another one with the id leaves the toast to it', async () => {
	const store = createToaster();
	const latest = deferred<string>();
	const { promise, resolve } = deferred<string>();
	const returned = store.promise(promise, {
		id: 'p',
		loading: 'One',
		success: () => {
			void store.promise(latest.promise, { id: 'p', loading: 'Two' });

			return 'One done';
		}
	});

	await settled(returned, () => resolve('x'));

	expect(store.toasts[0]).toMatchObject({ title: 'Two', loading: true });
});
