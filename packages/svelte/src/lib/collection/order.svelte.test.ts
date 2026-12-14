import { describe, expect, test } from 'vitest';
import type { CollectionEntry, CollectionKey } from '@tosic/uikit-core/collection';
import type { ReorderIntent } from '../attachments/sortable/types.js';
import { OrderOverlay } from './order.svelte.js';

function entries(...keys: number[]): CollectionEntry<number>[] {
	return keys.map((key, index) => ({ item: key, key, index }));
}

function keysOf(overlay: OrderOverlay, source: CollectionEntry<number>[]): CollectionKey[] {
	return overlay.apply(source).map((entry) => entry.key);
}

function moveOneToEnd(): ReorderIntent<CollectionKey> {
	return { activeId: 1, fromIndex: 0, toIndex: 2, afterId: 3 };
}

describe('OrderOverlay', () => {
	test('moves a key at once and keeps the move after the commit', async () => {
		const overlay = new OrderOverlay();
		const source = entries(1, 2, 3);

		overlay.apply(source);
		await overlay.reorder(moveOneToEnd(), () => {});

		expect(keysOf(overlay, source)).toEqual([2, 3, 1]);
	});

	test('shows the move while the commit is still pending', async () => {
		const overlay = new OrderOverlay();
		const source = entries(1, 2, 3);
		let release: () => void = () => {};

		overlay.apply(source);

		const pending = overlay.reorder(
			moveOneToEnd(),
			() => new Promise<void>((resolve) => (release = resolve))
		);

		expect(keysOf(overlay, source)).toEqual([2, 3, 1]);
		release();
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
		const overlay = new OrderOverlay();
		const source = entries(1, 2, 3);

		overlay.apply(source);

		await expect(overlay.reorder(moveOneToEnd(), commit)).rejects.toThrow('nope');

		expect(keysOf(overlay, source)).toEqual([1, 2, 3]);
	});

	test('restores the earlier overlay, not the source order, after a failed second move', async () => {
		const overlay = new OrderOverlay();
		const source = entries(1, 2, 3);
		const second: ReorderIntent<CollectionKey> = { activeId: 2, fromIndex: 0, toIndex: 2 };

		overlay.apply(source);
		await overlay.reorder(moveOneToEnd(), () => {});
		overlay.apply(source);

		await expect(
			overlay.reorder(second, () => Promise.reject(new Error('nope')))
		).rejects.toThrow();

		expect(keysOf(overlay, source)).toEqual([2, 3, 1]);
	});

	test('does not restore an overlay that clear already dropped', async () => {
		const overlay = new OrderOverlay();
		const source = entries(1, 2, 3);
		let fail: (error: Error) => void = () => {};

		overlay.apply(source);

		const pending = overlay.reorder(
			moveOneToEnd(),
			() => new Promise<void>((_resolve, reject) => (fail = reject))
		);

		overlay.clear();
		fail(new Error('nope'));

		await expect(pending).rejects.toThrow('nope');

		expect(keysOf(overlay, source)).toEqual([1, 2, 3]);
	});

	test('clear shows the source order again', async () => {
		const overlay = new OrderOverlay();
		const source = entries(1, 2, 3);

		overlay.apply(source);
		await overlay.reorder(moveOneToEnd(), () => {});
		overlay.clear();

		expect(keysOf(overlay, source)).toEqual([1, 2, 3]);
	});

	test('keys missing from the overlay keep source order after the listed ones', async () => {
		const overlay = new OrderOverlay();

		overlay.apply(entries(1, 2, 3));
		await overlay.reorder(moveOneToEnd(), () => {});

		expect(keysOf(overlay, entries(4, 3, 1, 5, 2))).toEqual([2, 3, 1, 4, 5]);
	});
});
