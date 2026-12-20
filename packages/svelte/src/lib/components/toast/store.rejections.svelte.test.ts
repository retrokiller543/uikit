import { expect, onTestFinished, test } from 'vitest';
import { deferred } from '../../test/deferred.js';
import { catchReportedErrors, catchUnhandledRejections } from '../../test/reported-errors.js';
import { createToaster } from './store.svelte.js';
import type { ToastPromiseOptions, ToasterStore } from './types.js';

const failure = new Error('save failed');

/** Rejects a promise the store follows, and returns the reasons that reached `unhandledrejection`. */
async function reject(
	options: ToastPromiseOptions<string>,
	use: (store: ToasterStore, returned: Promise<string>) => void = () => {}
): Promise<{ store: ToasterStore; reasons: unknown[] }> {
	const store = createToaster();
	const { promise, reject: fail } = deferred<string>();
	const rejections = catchUnhandledRejections();

	onTestFinished(rejections.stop);
	use(store, store.promise(promise, { id: 'p', loading: 'Saving', ...options }));
	fail(failure);
	await rejections.flush();

	return { store, reasons: rejections.reasons };
}

test('an ignored failure that a toast shows makes no noise', async () => {
	const { store, reasons } = await reject({ error: 'Could not save' });

	expect(store.toasts[0]).toMatchObject({ title: 'Could not save', variant: 'danger' });
	expect(reasons).toEqual([]);
});

test.each<[string, ToastPromiseOptions<string>, (store: ToasterStore) => void]>([
	['there is no error text', { success: 'Saved' }, () => {}],
	['the error text is empty', { error: '' }, () => {}],
	['the toast was closed', { error: 'Failed' }, (store) => store.dismiss('p')],
	[
		'a newer promise owns the toast',
		{ error: 'Failed' },
		(store) => void store.promise(new Promise(() => {}), { id: 'p', loading: 'Again' })
	]
])('an ignored failure surfaces when %s', async (_, options, use) => {
	const { reasons } = await reject(options, use);

	expect(reasons).toEqual([failure]);
});

test('an ignored failure surfaces when the error text callback throws', async () => {
	const reported = catchReportedErrors();
	const broken = new Error('bad text');

	onTestFinished(reported.stop);
	const { store, reasons } = await reject({
		error: () => {
			throw broken;
		}
	});

	expect(reasons).toEqual([failure]);
	expect(reported.errors).toEqual([broken]);
	expect(store.toasts).toEqual([]);
});

test('an ignored failure surfaces when the error text callback closes the toast', async () => {
	let close = () => {};

	const { reasons } = await reject(
		{
			error: () => {
				close();

				return 'Failed';
			}
		},
		(store) => (close = () => store.dismiss('p'))
	);

	expect(reasons).toEqual([failure]);
});

test('a caller that handles the returned promise gets the reason and no event', async () => {
	const caught: unknown[] = [];

	const { reasons } = await reject({}, (_, returned) => {
		returned.catch((reason) => caught.push(reason));
	});

	expect(caught).toEqual([failure]);
	expect(reasons).toEqual([]);
});
