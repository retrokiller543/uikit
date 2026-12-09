import { expect, test, vi } from 'vitest';
import { createOrderController, createSortable } from './index.js';

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

test('sortable exposes semantic keyboard movement through handles', async () => {
	let ids = ['a', 'b', 'c'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order });
	const zone = document.createElement('ul');
	const item = document.createElement('li');
	const handle = document.createElement('button');
	item.append(handle);
	zone.append(item);
	const detachZone = sortable.zone(zone);
	const detachItem = sortable.item('a')(item);
	const detachHandle = sortable.handle('a')(handle);
	expect(item).toHaveAttribute('data-ui-sortable-has-handle');

	handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
	handle.dispatchEvent(
		new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
	);
	handle.dispatchEvent(
		new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
	);
	await Promise.resolve();

	expect(ids).toEqual(['b', 'a', 'c']);

	cleanup(detachHandle);
	cleanup(detachItem);
	cleanup(detachZone);
	sortable.destroy();
});

test('item-only mode exposes keyboard sorting without a handle', async () => {
	let ids = ['a', 'b'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order });
	const zone = document.createElement('div');
	const first = document.createElement('article');
	const second = document.createElement('article');
	zone.append(first, second);
	sortable.zone(zone);
	sortable.item('a')(first);
	sortable.item('b')(second);

	expect(first).toHaveAttribute('tabindex', '0');
	first.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
	first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
	first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
	await Promise.resolve();

	expect(ids).toEqual(['b', 'a']);

	sortable.destroy();
});
