import { expect, onTestFinished, test } from 'vitest';
import { createToaster, toast } from './store.svelte.js';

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

test.each([
	['with an error text', 'Failed', 0],
	['with an error text function', () => 'Failed', 0],
	['without one', undefined, 1],
	['with an empty one', '', 1]
])('on the server an ignored failure %s is handled or surfaces', async (_, error, count) => {
	const failure = new Error('no');
	const reasons: unknown[] = [];
	const others = process.listeners('unhandledRejection');

	process.removeAllListeners('unhandledRejection');
	process.on('unhandledRejection', (reason) => reasons.push(reason));
	onTestFinished(() => {
		process.removeAllListeners('unhandledRejection');

		for (const other of others) process.on('unhandledRejection', other);
	});

	void createToaster().promise(Promise.reject(failure), { loading: 'Wait', error });
	await new Promise((resolve) => setTimeout(resolve));

	expect(reasons).toEqual(Array(count).fill(failure));
});
