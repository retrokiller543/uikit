import { expect, test, vi } from 'vitest';
import { centre, cleanup, mountSortable, startDrag } from '../../test/sortable-fixtures.js';
import { createOrderController, createSortable } from './index.js';

test('projects pointer movement and neighbor displacement through visual hooks', async () => {
	let ids = ['a', 'b', 'c'];
	const visualChanges: unknown[] = [];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({
		order,
		activationDistance: 1,
		onVisualChange: (change) => visualChanges.push(change)
	});
	const zone = document.createElement('ul');
	const nodes = ids.map((id, index) => {
		const node = document.createElement('li');
		vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
			x: 0,
			y: index * 30,
			width: 100,
			height: 20,
			top: index * 30,
			right: 100,
			bottom: index * 30 + 20,
			left: 0,
			toJSON: () => ({})
		});
		zone.append(node);
		sortable.item(id)(node);

		return node;
	});
	const detachZone = sortable.zone(zone);

	nodes[0].dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 5, clientY: 5 })
	);
	nodes[0].dispatchEvent(
		new PointerEvent('pointermove', { pointerId: 1, clientX: 7, clientY: 51 })
	);

	expect(zone).toHaveAttribute('data-ui-sortable-input', 'pointer');
	expect(nodes[0]).toHaveAttribute('data-ui-sortable-dragging');
	expect(nodes[0].style.getPropertyValue('--ui-sortable-x')).toBe('2px');
	expect(nodes[0].style.getPropertyValue('--ui-sortable-y')).toBe('46px');
	expect(nodes[1]).toHaveAttribute('data-ui-sortable-displaced');
	expect(nodes[1].style.getPropertyValue('--ui-sortable-y')).toBe('-30px');
	expect(visualChanges).toEqual(
		expect.arrayContaining([
			expect.objectContaining({ phase: 'active', reason: 'start' }),
			expect.objectContaining({ phase: 'active', reason: 'move' })
		])
	);

	nodes[0].dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 7, clientY: 51 }));
	await Promise.resolve();

	expect(nodes[0]).not.toHaveAttribute('data-ui-sortable-dragging');
	expect(nodes[0].style.getPropertyValue('--ui-sortable-y')).toBe('');
	expect(visualChanges.at(-1)).toEqual(expect.objectContaining({ phase: 'idle', reason: 'drop' }));

	cleanup(detachZone);
	sortable.destroy();
});

test('visual none retains state hooks while opting out of bundled presentation', () => {
	const order = createOrderController({ items: () => ['a'], move: () => {} });
	const sortable = createSortable({ order, visual: 'none' });
	const zone = document.createElement('ul');
	const item = document.createElement('li');
	zone.append(item);
	const detachZone = sortable.zone(zone);
	const detachItem = sortable.item('a')(item);

	expect(zone).toHaveAttribute('data-ui-sortable-visual', 'none');
	expect(item).toHaveAttribute('data-ui-sortable-item');

	cleanup(detachItem);
	cleanup(detachZone);
	sortable.destroy();
});

test('wrapped layout reorders across columns and projects two-axis slot displacement', async () => {
	let ids = ['a', 'b', 'c', 'd'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order, layout: 'wrapped', activationDistance: 1 });
	const zone = document.createElement('div');
	const positions = [
		{ left: 0, top: 0 },
		{ left: 120, top: 0 },
		{ left: 0, top: 80 },
		{ left: 120, top: 80 }
	];
	const nodes = ids.map((id, index) => {
		const node = document.createElement('article');
		const position = positions[index];

		vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
			x: position.left,
			y: position.top,
			left: position.left,
			top: position.top,
			right: position.left + 100,
			bottom: position.top + 60,
			width: 100,
			height: 60,
			toJSON: () => ({})
		});
		zone.append(node);
		sortable.item(id)(node);

		return node;
	});
	sortable.zone(zone);

	nodes[0].dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 50, clientY: 30 })
	);
	nodes[0].dispatchEvent(
		new PointerEvent('pointermove', { pointerId: 1, clientX: 170, clientY: 110 })
	);

	expect(nodes[1].style.getPropertyValue('--ui-sortable-x')).toBe('-120px');
	expect(nodes[1].style.getPropertyValue('--ui-sortable-y')).toBe('0px');
	expect(nodes[2].style.getPropertyValue('--ui-sortable-x')).toBe('120px');
	expect(nodes[2].style.getPropertyValue('--ui-sortable-y')).toBe('-80px');

	nodes[0].dispatchEvent(
		new PointerEvent('pointerup', { pointerId: 1, clientX: 170, clientY: 110 })
	);
	await Promise.resolve();

	expect(ids).toEqual(['b', 'c', 'a', 'd']);

	sortable.destroy();
});

test('visual callback errors still clear active sortable state', async () => {
	const order = createOrderController({ items: () => ['a'], move: () => {} });
	const sortable = createSortable({
		order,
		activationDistance: 1,
		onVisualChange: (change) => {
			if (change.phase === 'active' && change.reason === 'move') throw new Error('visual failed');
		}
	});
	const zone = document.createElement('div');
	const item = document.createElement('article');
	zone.append(item);
	sortable.zone(zone);
	sortable.item('a')(item);
	const errors: ErrorEvent[] = [];
	const catchError = (event: ErrorEvent) => {
		errors.push(event);
		event.preventDefault();
	};
	window.addEventListener('error', catchError);

	item.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 0, clientY: 0 })
	);
	item.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 20, clientY: 0 }));
	await Promise.resolve();
	expect(item).not.toHaveAttribute('data-ui-sortable-dragging');
	expect(errors[0]?.error).toEqual(expect.objectContaining({ message: 'visual failed' }));

	window.removeEventListener('error', catchError);
	sortable.destroy();
});

test("an item's own offset survives a drag and a cancel() without one", () => {
	const { items, sortable, unmount } = mountSortable();
	const item = items.get('b')!;

	item.style.setProperty('--ui-sortable-x', '3px');
	sortable.cancel();
	expect(item.style.getPropertyValue('--ui-sortable-x')).toBe('3px');

	startDrag(items.get('a')!);
	expect(item.style.getPropertyValue('--ui-sortable-x')).toBe('0px');
	sortable.cancel();
	expect(item.style.getPropertyValue('--ui-sortable-x')).toBe('3px');
	unmount();
});

test('an item detached while another one is dragged is cleaned up when the drag ends', () => {
	const { items, sortable, detachItem, unmount } = mountSortable();
	const neighbour = items.get('b')!;

	startDrag(items.get('a')!);
	detachItem('b');
	sortable.cancel();

	expect(neighbour.style.getPropertyValue('--ui-sortable-x')).toBe('');
	expect(neighbour).not.toHaveAttribute('data-ui-sortable-target');
	unmount();
});
