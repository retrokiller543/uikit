import { describe, expect, test } from 'vitest';
import type { CollectionEntry, CollectionKey } from '@tosic/uikit-core/collection';
import { gate, moveFirstToEnd, moveSecondToEnd } from '../test/collection-fixtures.svelte.js';
import { OrderOverlay } from './order.svelte.js';

function entries(...keys: number[]): CollectionEntry<number>[] {
	return keys.map((key, index) => ({ item: key, key, index }));
}

function keysOf(overlay: OrderOverlay, source: CollectionEntry<number>[]): CollectionKey[] {
	return overlay.apply(source).map((entry) => entry.key);
}

function setup() {
	const overlay = new OrderOverlay();
	const source = entries(1, 2, 3);

	overlay.apply(source);

	return { overlay, source };
}

describe('OrderOverlay', () => {
	test('moves a key at once and keeps the move after the commit', async () => {
		const { overlay, source } = setup();

		await overlay.reorder(moveFirstToEnd, () => {});

		expect(keysOf(overlay, source)).toEqual([2, 3, 1]);
	});

	test('shows the move while the commit is still pending', async () => {
		const { overlay, source } = setup();
		const commit = gate<void>();

		const pending = overlay.reorder(moveFirstToEnd, () => commit.promise);

		expect(keysOf(overlay, source)).toEqual([2, 3, 1]);
		commit.resolve();
		await pending;
	});

	test.each([
		[
			'throws',
			() => {
				throw new Error('nope');
			}
		],
		['rejects', () => Promise.reject(new Error('nope'))]
	])('restores the previous order and rethrows when the commit %s', async (_name, commit) => {
		const { overlay, source } = setup();

		await expect(overlay.reorder(moveFirstToEnd, commit)).rejects.toThrow('nope');

		expect(keysOf(overlay, source)).toEqual([1, 2, 3]);
	});

	test('restores the earlier overlay, not the source order, after a failed second move', async () => {
		const { overlay, source } = setup();

		await overlay.reorder(moveFirstToEnd, () => {});
		overlay.apply(source);

		await expect(
			overlay.reorder(moveSecondToEnd, () => Promise.reject(new Error('nope')))
		).rejects.toThrow();

		expect(keysOf(overlay, source)).toEqual([2, 3, 1]);
	});

	test('does not restore an overlay that clear already dropped', async () => {
		const { overlay, source } = setup();
		const commit = gate<void>();

		const pending = overlay.reorder(moveFirstToEnd, () => commit.promise);

		overlay.clear();
		commit.reject(new Error('nope'));

		await expect(pending).rejects.toThrow('nope');

		expect(keysOf(overlay, source)).toEqual([1, 2, 3]);
	});

	test('clear shows the source order again', async () => {
		const { overlay, source } = setup();

		await overlay.reorder(moveFirstToEnd, () => {});
		overlay.clear();

		expect(keysOf(overlay, source)).toEqual([1, 2, 3]);
	});

	test('keys missing from the overlay keep source order after the listed ones', async () => {
		const { overlay } = setup();

		await overlay.reorder(moveFirstToEnd, () => {});

		expect(keysOf(overlay, entries(4, 3, 1, 5, 2))).toEqual([2, 3, 1, 4, 5]);
	});
});
