import { expect, test, vi } from 'vitest';
import { centre, firePointer, mountSortable } from '../../test/sortable-fixtures.js';
import { createOrderController, createSortable } from './index.js';

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

test('pointer sorting calculates downward insertion after removing the active item', async () => {
	let ids = ['a', 'b', 'c'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order, activationDistance: 1 });
	const zone = document.createElement('ul');
	const nodes = ids.map((id, index) => {
		const node = document.createElement('li');
		vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
			x: 0,
			y: index * 20,
			width: 100,
			height: 20,
			top: index * 20,
			right: 100,
			bottom: index * 20 + 20,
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
		new PointerEvent('pointermove', { pointerId: 1, clientX: 5, clientY: 31 })
	);
	nodes[0].dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 5, clientY: 31 }));
	await Promise.resolve();

	expect(ids).toEqual(['b', 'a', 'c']);

	cleanup(detachZone);
	sortable.destroy();
});

test('whole-item dragging ignores nested interactive controls', () => {
	const starts: string[] = [];
	const order = createOrderController({ items: () => ['a'], move: () => {} });
	const sortable = createSortable({
		order,
		activationDistance: 1,
		onVisualChange: (change) => {
			if (change.phase === 'active' && change.reason === 'start') starts.push('started');
		}
	});
	const zone = document.createElement('div');
	const item = document.createElement('article');
	const button = document.createElement('button');
	button.textContent = 'Inspect';
	item.append(button);
	zone.append(item);
	sortable.zone(zone);
	sortable.item('a')(item);

	button.dispatchEvent(
		new PointerEvent('pointerdown', {
			pointerId: 1,
			button: 0,
			clientX: 0,
			clientY: 0,
			bubbles: true
		})
	);
	button.dispatchEvent(
		new PointerEvent('pointermove', { pointerId: 1, clientX: 0, clientY: 20, bubbles: true })
	);
	expect(starts).toEqual([]);

	item.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 2, button: 0, clientX: 0, clientY: 0 })
	);
	item.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientX: 0, clientY: 20 }));
	expect(starts).toEqual(['started']);

	sortable.destroy();
});

test('handle transfers pointer activation away from the sortable item', () => {
	const starts: string[] = [];
	const order = createOrderController({ items: () => ['a'], move: () => {} });
	const sortable = createSortable({
		order,
		activationDistance: 1,
		onVisualChange: (change) => {
			if (change.phase === 'active' && change.reason === 'start') starts.push('started');
		}
	});
	const zone = document.createElement('div');
	const item = document.createElement('article');
	const handle = document.createElement('button');
	item.append(handle);
	zone.append(item);
	sortable.zone(zone);
	sortable.item('a')(item);
	const detachHandle = sortable.handle('a')(handle);

	item.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 0, clientY: 0 })
	);
	item.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 0, clientY: 20 }));
	expect(starts).toEqual([]);

	handle.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 2, button: 0, clientX: 0, clientY: 0 })
	);
	handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientX: 0, clientY: 20 }));
	expect(starts).toEqual(['started']);
	expect(handle).toHaveAttribute('data-ui-drag-source-active');
	expect(item).not.toHaveAttribute('data-ui-drag-source-active');

	if (typeof detachHandle === 'function') detachHandle();
	sortable.cancel();
	expect(item).not.toHaveAttribute('data-ui-sortable-has-handle');
	item.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 3, button: 0, clientX: 0, clientY: 0 })
	);
	item.dispatchEvent(new PointerEvent('pointermove', { pointerId: 3, clientX: 0, clientY: 20 }));
	expect(starts).toEqual(['started', 'started']);

	sortable.destroy();
});

test('lost pointer capture cancels sortable visuals and autoscroll state', () => {
	const order = createOrderController({ items: () => ['a', 'b'], move: () => {} });
	const sortable = createSortable({ order, activationDistance: 1, autoScroll: true });
	const zone = document.createElement('div');
	const first = document.createElement('article');
	const second = document.createElement('article');
	zone.append(first, second);
	sortable.zone(zone);
	sortable.item('a')(first);
	sortable.item('b')(second);

	first.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 0, clientY: 0 })
	);
	first.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 20, clientY: 0 }));
	expect(first).toHaveAttribute('data-ui-sortable-dragging');

	first.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 1 }));
	expect(first).not.toHaveAttribute('data-ui-sortable-dragging');
	expect(zone).not.toHaveAttribute('data-ui-sortable-active');

	sortable.destroy();
});

test('horizontal collision follows visual RTL order', async () => {
	let ids = ['a', 'b', 'c'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order, orientation: 'horizontal', activationDistance: 1 });
	const zone = document.createElement('div');
	zone.dir = 'rtl';
	document.body.append(zone);
	const nodes = ids.map((id, index) => {
		const node = document.createElement('article');
		const left = (2 - index) * 100;
		vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
			x: left,
			y: 0,
			left,
			top: 0,
			right: left + 80,
			bottom: 40,
			width: 80,
			height: 40,
			toJSON: () => ({})
		});
		zone.append(node);
		sortable.item(id)(node);

		return node;
	});
	sortable.zone(zone);

	nodes[0].dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 240, clientY: 20 })
	);
	nodes[0].dispatchEvent(
		new PointerEvent('pointermove', { pointerId: 1, clientX: 20, clientY: 20 })
	);
	nodes[0].dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 20, clientY: 20 }));
	await Promise.resolve();

	expect(ids).toEqual(['b', 'c', 'a']);
	sortable.destroy();
	zone.remove();
});

test.each([
	{ dir: 'rtl', towards: -1 },
	{ dir: 'ltr', towards: 1 }
] as const)('a wrapped $dir row drops past the far side of an item', ({ dir, towards }) => {
	const { items, order, unmount } = mountSortable({
		dir,
		layout: 'wrapped',
		ids: ['a', 'b', 'c', 'd', 'e', 'f'],
		zoneStyle: 'display: grid; grid-template-columns: repeat(3, 50px); width: 150px',
		itemStyle: 'height: 50px'
	});
	const first = items.get('a')!;
	const last = centre(items.get('c')!);
	const drop = { x: last.x + towards * 20, y: last.y };

	firePointer(first, 'pointerdown', centre(first));
	firePointer(first, 'pointermove', drop);
	firePointer(first, 'pointerup', drop);

	expect(order()).toBe('bcadef');
	unmount();
});

test('autoscroll clamps to the pre-drag scroll extent', () => {
	const order = createOrderController({ items: () => ['a', 'b'], move: () => {} });
	const sortable = createSortable({
		order,
		orientation: 'horizontal',
		activationDistance: 1,
		autoScroll: { edge: 40, maxSpeed: 20 }
	});
	const zone = document.createElement('div');
	const first = document.createElement('article');
	const second = document.createElement('article');
	zone.append(first, second);
	Object.defineProperties(zone, {
		clientWidth: { value: 100 },
		scrollWidth: { value: 300 }
	});
	vi.spyOn(zone, 'getBoundingClientRect').mockReturnValue({
		x: 0,
		y: 0,
		left: 0,
		top: 0,
		right: 100,
		bottom: 40,
		width: 100,
		height: 40,
		toJSON: () => ({})
	});
	vi.spyOn(zone, 'scrollTo').mockImplementation((left = 0) => {
		zone.scrollLeft = Number(left);
	});
	vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
		callback(0);
		return 1;
	});
	vi.stubGlobal('cancelAnimationFrame', () => {});
	sortable.zone(zone);
	sortable.item('a')(first);
	sortable.item('b')(second);

	first.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 10, clientY: 20 })
	);
	first.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 99, clientY: 20 }));

	expect(zone.scrollLeft).toBeLessThanOrEqual(200);

	vi.unstubAllGlobals();
	sortable.destroy();
});
