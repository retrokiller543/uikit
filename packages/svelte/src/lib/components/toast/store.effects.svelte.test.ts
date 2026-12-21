import { flushSync } from 'svelte';
import { expect, test } from 'vitest';
import { createToaster, toasterInternals } from './store.svelte.js';

/** Runs `effect` in a root, flushes, and returns how often it ran plus a way to flush again. */
function runEffect(effect: () => void) {
	let runs = 0;
	const stop = $effect.root(() => {
		$effect(() => {
			runs++;
			effect();
		});
	});
	flushSync();

	return { runs: () => runs, flush: flushSync, stop };
}

test('an effect that opens a toast runs once and leaves one toast', () => {
	const store = createToaster();
	const run = runEffect(() => store('Saved'));

	run.flush();

	expect(run.runs()).toBe(1);
	expect(store.toasts).toHaveLength(1);
	run.stop();
});

test('an effect that reuses the id of an open toast runs once', () => {
	const store = createToaster();
	store('One', { id: 'a' });
	const run = runEffect(() => store('Again', { id: 'a' }));

	run.flush();

	expect(run.runs()).toBe(1);
	expect(store.toasts.map((t) => t.title)).toEqual(['Again']);
	run.stop();
});

test('an effect that updates a toast runs once', () => {
	const store = createToaster();
	store('One', { id: 'a' });
	const run = runEffect(() => store.update('a', { title: 'Changed' }));

	run.flush();

	expect(run.runs()).toBe(1);
	expect(store.toasts.map((t) => t.title)).toEqual(['Changed']);
	run.stop();
});

test('an effect that dismisses a toast runs once', () => {
	const store = createToaster();
	store('One', { id: 'a' });
	const run = runEffect(() => store.dismiss('a'));

	run.flush();

	expect(run.runs()).toBe(1);
	expect(store.toasts).toEqual([]);
	run.stop();
});

test('an effect that attaches and detaches a Toaster runs once', () => {
	const store = createToaster();

	store('One');

	const run = runEffect(() => {
		const detach = toasterInternals(store).attach();

		return detach;
	});

	run.flush();

	expect(run.runs()).toBe(1);
	run.stop();
});

test('an effect that reads the toasts still reruns when they change', () => {
	const store = createToaster();
	const seen: number[] = [];
	const run = runEffect(() => seen.push(store.toasts.length));

	store('One');
	flushSync();
	store.dismiss();
	flushSync();

	expect(seen).toEqual([0, 1, 0]);
	run.stop();
});

test('the source function of promise keeps its own tracking', () => {
	const store = createToaster();
	let count = $state(0);
	let calls = 0;
	const run = runEffect(() => {
		void store.promise(
			() => {
				calls++;

				return Promise.resolve(count);
			},
			{ loading: 'Wait' }
		);
	});

	expect([run.runs(), calls]).toEqual([1, 1]);
	count = 1;
	flushSync();

	expect([run.runs(), calls]).toEqual([2, 2]);
	run.stop();
});
