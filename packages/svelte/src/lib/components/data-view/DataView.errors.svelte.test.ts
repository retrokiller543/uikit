import { CollectionError, type CollectionKey } from '@tosic/uikit-core/collection';
import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createOrderController } from '../../attachments/sortable/index.js';
import {
	accountCollection,
	accounts,
	cleanupCollections
} from '../../test/collection-fixtures.svelte.js';
import { handle, itemLabel, live, moveDown, names } from '../../test/data-view-fixtures.js';
import { catchReportedErrors } from '../../test/reported-errors.js';
import type { Collection } from '../../collection/types.js';
import { DataViewReorder } from './data-view-reorder.svelte.js';
import DataViewTestHost from './DataViewTestHost.svelte';

type Moves = { move?: (intent: never) => Promise<void> };

const captured: Moves = {};

vi.mock('../../attachments/sortable/index.js', async (importOriginal) => {
	const original = await importOriginal<typeof import('../../attachments/sortable/index.js')>();

	return {
		...original,
		createOrderController: ((options: Parameters<typeof createOrderController>[0]) => {
			captured.move = options.move as Moves['move'];

			return original.createOrderController(options);
		}) as typeof createOrderController
	};
});

afterEach(cleanupCollections);

test('moving an item that is not on the page rejects with the invalid-key code', async () => {
	const model = { result: { entries: [] }, canReorder: true, reorder: vi.fn() };

	new DataViewReorder({
		model: () => model as unknown as Collection<unknown, any, any>,
		reorderable: () => true,
		layout: () => 'list',
		itemLabel: () => undefined,
		handleLabel: () => (name) => name,
		onreorder: () => undefined,
		onreordererror: () => undefined
	});

	const error = await captured.move!({
		activeId: 9 as CollectionKey,
		fromIndex: 0,
		toIndex: 1
	} as never).catch((caught: unknown) => caught);

	expect(error).toBeInstanceOf(CollectionError);
	expect(error).toHaveProperty('code', 'invalid-key');
	expect(model.reorder).not.toHaveBeenCalled();
});

test('a failing onreorder without onreordererror rolls back, is announced and is reported', async () => {
	const caught = catchReportedErrors();
	const failure = new Error('refused');
	const onreorder = vi.fn(() => {
		throw failure;
	});
	const screen = await render(DataViewTestHost, { reorderable: true, itemLabel, onreorder });

	await moveDown(screen, 'Household');
	await expect.poll(() => live(screen).textContent).toBe('Household could not be moved.');
	caught.stop();

	expect(names(screen)).toEqual(['Household', 'Travel', 'Savings']);
	expect(caught.errors).toEqual([failure]);
});

test('an error that onreordererror handled is not reported again', async () => {
	const caught = catchReportedErrors();
	const onreordererror = vi.fn();
	const screen = await render(DataViewTestHost, {
		reorderable: true,
		itemLabel,
		onreorder: () => Promise.reject(new Error('refused')),
		onreordererror
	});

	await moveDown(screen, 'Household');
	await expect.poll(() => live(screen).textContent).toBe('Household could not be moved.');
	caught.stop();

	expect(onreordererror).toHaveBeenCalledTimes(1);
	expect(caught.errors).toEqual([]);
});

test('an error thrown by onreordererror itself is reported', async () => {
	const caught = catchReportedErrors();
	const own = new Error('handler broke');
	const screen = await render(DataViewTestHost, {
		reorderable: true,
		itemLabel,
		onreorder: () => {
			throw new Error('refused');
		},
		onreordererror: () => {
			throw own;
		}
	});

	await moveDown(screen, 'Household');
	await expect.poll(() => live(screen).textContent).toBe('Household could not be moved.');
	caught.stop();

	expect(names(screen)).toEqual(['Household', 'Travel', 'Savings']);
	expect(caught.errors).toEqual([own]);
});

test('an error of the collection that never reached onreordererror is reported', async () => {
	const caught = catchReportedErrors();
	const refusal = new CollectionError('reorder-unavailable', 'not now');
	const real = accountCollection({ kind: 'local', items: () => accounts }, { pageSize: 3 });
	const collection = new Proxy(real, {
		get(target, property) {
			if (property === 'reorder') return () => Promise.reject(refusal);

			const value = Reflect.get(target, property, target);

			return typeof value === 'function' ? value.bind(target) : value;
		}
	});
	const onreordererror = vi.fn();
	const screen = await render(DataViewTestHost, {
		collection,
		reorderable: true,
		itemLabel,
		onreorder: vi.fn(),
		onreordererror
	});

	await moveDown(screen, 'Household');
	await expect.element(handle(screen, 'Household')).not.toHaveAttribute('aria-disabled');
	await expect.poll(() => caught.errors.length).toBe(1);
	caught.stop();

	expect(caught.errors[0]).toBe(refusal);
	expect(onreordererror).not.toHaveBeenCalled();
});
