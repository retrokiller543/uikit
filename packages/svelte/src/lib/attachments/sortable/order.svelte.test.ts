import { expect, test, vi } from 'vitest';
import { createOrderController, createSortable } from './index.js';

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

test('order controller delegates stable-key reorder intents to application mutation', async () => {
	let ids = ['a', 'b', 'c'];
	const mutation = vi.fn((intent: { activeId: string; toIndex: number }) => {
		const next = ids.filter((id) => id !== intent.activeId);
		next.splice(intent.toIndex, 0, intent.activeId);
		ids = next;
	});
	const order = createOrderController({ items: () => ids, move: mutation });

	await order.move('a', 2);

	expect(ids).toEqual(['b', 'c', 'a']);
	expect(mutation).toHaveBeenCalledWith({
		activeId: 'a',
		fromIndex: 0,
		toIndex: 2,
		beforeId: undefined,
		afterId: 'c'
	});
});

test('event-driven sortable commits report mutation errors without unhandled rejection', async () => {
	const onError = vi.fn();
	const order = createOrderController({
		items: () => ['a', 'b'],
		move: async () => {
			throw new Error('move failed');
		}
	});
	const sortable = createSortable({ order, onError });
	const zone = document.createElement('ul');
	const item = document.createElement('li');
	const handle = document.createElement('button');
	item.append(handle);
	zone.append(item);
	sortable.zone(zone);
	sortable.item('a')(item);
	sortable.handle('a')(handle);

	handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
	handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
	handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
	await Promise.resolve();
	await Promise.resolve();

	expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'move failed' }), {
		activeId: 'a',
		fromIndex: 0,
		toIndex: 1,
		beforeId: undefined,
		afterId: 'b'
	});

	sortable.destroy();
});
