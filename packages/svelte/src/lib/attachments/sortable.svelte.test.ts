import { expect, test, vi } from 'vitest';
import { createOrderController, createSortable } from './sortable.svelte.js';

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
