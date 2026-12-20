import { expect, test, vi } from 'vitest';
import { catchReportedErrors } from '../../test/reported-errors.js';
import { createToaster, toasterInternals } from './store.svelte.js';
import type { ToastDismissEvent } from './types.js';

const titles = (store: { toasts: readonly { title?: string }[] }) =>
	store.toasts.map((t) => t.title);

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
		['Plain', undefined, false],
		['Ok', 'success', false],
		['Info', 'info', false],
		['Warn', 'warning', false],
		['Bad', 'danger', false],
		['Wait', undefined, true]
	]);
	expect(new Set(store.toasts.map((t) => t.id)).size).toBe(6);
	expect(new Set(store.toasts.map((t) => t.key)).size).toBe(6);
});

test('a plain, typed or custom call on a loading toast turns loading off', () => {
	const store = createToaster();
	const calls = [
		(id: string) => store('Plain', { id }),
		(id: string) => store.success('Ok', { id }),
		(id: string) => store.info('Info', { id }),
		(id: string) => store.warning('Warn', { id }),
		(id: string) => store.error('Bad', { id }),
		(id: string) => store.custom((() => {}) as never, { id })
	];

	for (const call of calls) {
		const id = String(store.loading('Saving'));
		call(id);
		expect(store.toasts.at(-1)).toMatchObject({ id, loading: false });
	}
});

test('a typed call can still ask for loading, and update merges only what it is given', () => {
	const store = createToaster();

	store.success('Ok', { id: 'a', loading: true });
	store.update('a', { title: 'Changed' });

	expect(store.toasts[0]).toMatchObject({ title: 'Changed', loading: true });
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

test('a toaster refuses a store it did not make', () => {
	expect(() => toasterInternals((() => 1) as never)).toThrow(
		new TypeError('Toaster needs a store made by createToaster().')
	);
});

test('a generated id starts with ui-toast- and is never the id of a listed toast', () => {
	const store = createToaster();
	const [, prefix, number] = /^(.*?)(\d+)$/.exec(String(store('First')))!;
	const taken = Array.from({ length: 10 }, (_, index) => `${prefix}${Number(number) + 10 + index}`);

	for (const id of taken) store('Row', { id });

	const id = store('New');

	expect(taken).not.toContain(id);
	expect(store.toasts).toHaveLength(12);
	expect(prefix).toBe('ui-toast-');
});
