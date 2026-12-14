import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { centre, firePointer, mountSortable, startDrag } from '../../test/sortable-fixtures.js';

const name = (id: string) => `Item ${id}`;

test('a second pointer ends the drag of the first, whose later events do nothing', () => {
	const onVisualChange = vi.fn();
	const { items, zone, order, unmount } = mountSortable({ onVisualChange });
	const first = items.get('a')!;
	const second = items.get('b')!;
	const end = centre(items.get('d')!);

	startDrag(first, 'touch', 1);
	startDrag(second, 'touch', 2);
	expect(onVisualChange).toHaveBeenCalledWith(
		expect.objectContaining({
			phase: 'idle',
			reason: 'cancel',
			previous: expect.objectContaining({ activeId: 'a' })
		})
	);
	expect(first).not.toHaveAttribute('data-ui-sortable-dragging');

	firePointer(first, 'pointermove', end, 'touch', 1);
	firePointer(first, 'pointerup', end, 'touch', 1);
	expect(order()).toBe('abcd');
	expect(zone).toHaveAttribute('data-ui-sortable-active', 'b');

	firePointer(second, 'pointermove', end, 'touch', 2);
	firePointer(second, 'pointerup', end, 'touch', 2);
	expect(order()).toBe('acdb');
	unmount();
});

test('a pointer drag ends a keyboard pickup before it measures the items', async () => {
	const { items, region, unmount } = mountSortable({ label: name });
	const displaced = items.get('b')!;
	const dragged = items.get('c')!;

	items.get('a')!.focus();
	await userEvent.keyboard(' {ArrowDown}');
	expect(displaced.style.getPropertyValue('--ui-sortable-y')).toBe('-40px');

	const { pointer } = startDrag(dragged);
	await Promise.resolve();
	expect(region).toHaveTextContent('Item a move cancelled.');
	expect(displaced.style.getPropertyValue('--ui-sortable-y')).toBe('0px');

	region.textContent = '';
	firePointer(dragged, 'pointercancel', pointer);
	await Promise.resolve();
	expect(region).toBeEmptyDOMElement();
	expect(displaced.style.getPropertyValue('--ui-sortable-y')).toBe('');
	unmount();
});

test('a new drag measures items at rest while a theme still animates them back', async () => {
	const onVisualChange = vi.fn();
	const { items, unmount } = mountSortable({
		itemStyle: 'height: 40px; transition: translate 10s linear',
		onVisualChange
	});
	const displaced = items.get('b')!;
	const { top } = displaced.getBoundingClientRect();

	items.get('a')!.focus();
	await userEvent.keyboard(' {ArrowDown}');
	for (const animation of displaced.getAnimations()) animation.finish();
	expect(displaced.getBoundingClientRect().top).toBe(top - 40);

	startDrag(items.get('c')!);

	const { state } = onVisualChange.mock.lastCall![0];
	expect(state.activeId).toBe('c');
	expect(state.rects.get('b').top).toBe(top);
	unmount();
});

test('a keyboard pickup ends a pointer drag', async () => {
	const { items, region, order, unmount } = mountSortable({ label: name });
	const dragged = items.get('a')!;
	const end = centre(items.get('d')!);

	items.get('b')!.focus();
	startDrag(dragged);
	await userEvent.keyboard(' ');
	expect(region).toHaveTextContent('Item b picked up. Position 2 of 4.');
	expect(dragged).not.toHaveAttribute('data-ui-sortable-dragging');

	firePointer(dragged, 'pointermove', end);
	firePointer(dragged, 'pointerup', end);
	expect(order()).toBe('abcd');

	await userEvent.keyboard('{ArrowDown}{Enter}');
	expect(order()).toBe('acbd');
	unmount();
});

test('dragging the item that is picked up ends the pickup and keeps the drag', async () => {
	const { items, region, order, unmount } = mountSortable({ label: name });
	const item = items.get('a')!;
	const drop = centre(items.get('b')!);

	item.focus();
	await userEvent.keyboard(' ');
	startDrag(item);
	await Promise.resolve();
	expect(region).toHaveTextContent('Item a move cancelled.');

	firePointer(item, 'pointermove', { x: drop.x, y: drop.y + 5 });
	firePointer(item, 'pointerup', { x: drop.x, y: drop.y + 5 });
	expect(order()).toBe('bacd');
	unmount();
});
