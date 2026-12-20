import { expect, test, vi } from 'vitest';
import { deferred } from '../../test/deferred.js';
import { createToaster } from './store.svelte.js';
import type { ToasterStore } from './types.js';

const failed = {
	title: 'Failed',
	description: 'Disk full',
	duration: 99,
	action: { label: 'Retry' }
};

/** Leaves an open toast with the id `s` that a failed promise set up. */
async function failSave(store: ToasterStore): Promise<void> {
	await store
		.promise(Promise.reject(new Error('no')), {
			id: 's',
			loading: 'Saving',
			error: failed,
			cancel: { label: 'Later' },
			data: 'first'
		})
		.catch(() => {});
	expect(store.toasts[0]).toMatchObject({ ...failed, variant: 'danger', data: 'first' });
}

test('a promise that reuses the toast of a failed one starts and ends without its options', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	await failSave(store);
	const { key } = store.toasts[0];

	const returned = store.promise(promise, { id: 's', loading: 'Saving again', success: 'Saved' });

	expect(store.toasts).toHaveLength(1);
	expect(store.toasts[0]).toEqual({
		id: 's',
		key,
		state: 'open',
		title: 'Saving again',
		loading: true
	});

	resolve('x');
	await returned;

	expect(store.toasts[0]).toEqual({
		id: 's',
		key,
		state: 'open',
		title: 'Saved',
		variant: 'success',
		loading: false
	});
});

test('what an update or another call set since the earlier promise stays', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	const ondismiss = vi.fn();
	await failSave(store);

	store.update('s', { description: 'Edited', ondismiss });
	store.info('Noted', { id: 's', data: 'second' });
	const returned = store.promise(promise, { id: 's', loading: 'Saving again', success: 'Saved' });
	const kept = { description: 'Edited', data: 'second', ondismiss };

	expect(store.toasts[0]).toMatchObject({ ...kept, title: 'Saving again' });
	expect(store.toasts[0].variant).toBeUndefined();
	expect(store.toasts[0].action).toBeUndefined();

	resolve('x');
	await returned;

	expect(store.toasts[0]).toMatchObject({ ...kept, title: 'Saved', variant: 'success' });
	expect(store.toasts[0].action).toBeUndefined();
});

test('a promise that takes over a pending one drops its shared and loading options', async () => {
	const store = createToaster();
	const { promise, resolve } = deferred<string>();
	void store.promise(new Promise(() => {}), {
		id: 's',
		duration: 99,
		loading: { title: 'One', description: 'busy', variant: 'info' }
	});

	const returned = store.promise(promise, { id: 's', loading: 'Two', success: 'Two done' });

	expect(store.toasts[0]).toMatchObject({ title: 'Two', loading: true });
	expect(store.toasts[0].description).toBeUndefined();
	expect(store.toasts[0].duration).toBeUndefined();
	expect(store.toasts[0].variant).toBeUndefined();

	resolve('x');
	await returned;

	expect(store.toasts[0]).toMatchObject({ title: 'Two done', variant: 'success' });
	expect(store.toasts[0].description).toBeUndefined();
});

test('a loading phase inherits no variant from the toast it reuses, but takes one it is given', () => {
	const store = createToaster();
	const pending = new Promise<string>(() => {});
	store.error('Failed', { id: 's', description: 'kept' });

	void store.promise(pending, { id: 's', loading: 'Saving' });

	expect(store.toasts[0]).toMatchObject({ title: 'Saving', description: 'kept' });
	expect(store.toasts[0].variant).toBeUndefined();

	void store.promise(pending, { id: 's', loading: 'Saving', variant: 'info' });

	expect(store.toasts[0].variant).toBe('info');
});
