import { expect, test } from 'vitest';
import { createToaster, toast } from './toaster.svelte.js';

test('on the server every call returns an id and nothing is stored', async () => {
	const store = createToaster();

	const ids = [store('A'), store.success('B'), store.loading('C'), store.error('D', { id: 'd' })];
	store.update('d', { title: 'E' });
	store.dismiss('d');
	store.dismiss();

	expect(ids.every((id) => id !== undefined && id !== '')).toBe(true);
	expect(ids[3]).toBe('d');
	expect(store.toasts).toEqual([]);
	expect(toast.toasts).toEqual([]);
});

test('on the server promise still runs the function and returns its result', async () => {
	const store = createToaster();

	await expect(
		store.promise(() => Promise.resolve(3), { loading: 'Wait', success: 'Done' })
	).resolves.toBe(3);
	await expect(store.promise(Promise.reject(new Error('no')), { loading: 'Wait' })).rejects.toThrow(
		'no'
	);
	expect(store.toasts).toEqual([]);
});
