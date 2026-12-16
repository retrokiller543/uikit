import { get } from 'svelte/store';
import { describe, expect, test, vi } from 'vitest';
import type { DataViewVirtualizerBinding } from '../components/data-view/virtual-types.js';
import { createVirtualizer, type VirtualizerOptions } from './virtualizer.js';

function keysOf(count: number, prefix = 'item'): string[] {
	return Array.from({ length: count }, (_, index) => `${prefix}-${index}`);
}

function create(options: Partial<VirtualizerOptions> = {}) {
	return createVirtualizer({
		estimateSize: () => 40,
		initialRect: { width: 320, height: 120 },
		overscan: 0,
		...options
	});
}

function indexesOf(binding: DataViewVirtualizerBinding): number[] {
	return get(binding.window).items.map((item) => item.index);
}

function rowElement(height: number): HTMLElement {
	const element = document.createElement('div');

	element.style.height = `${height}px`;
	document.body.append(element);

	return element;
}

describe('threshold', () => {
	test('is 200 by default and accepts zero', () => {
		expect(create().threshold).toBe(200);
		expect(create({ threshold: 0 }).threshold).toBe(0);
	});

	test.each([-1, 1.5, Number.NaN, Infinity])('rejects %s', (threshold) => {
		expect(() => create({ threshold })).toThrow(
			expect.objectContaining({ code: 'invalid-threshold' })
		);
	});
});

describe('binding', () => {
	test('is the only live one until it is destroyed, also when destroyed twice', () => {
		const virtualizer = create();
		const first = virtualizer.bind('list', { keys: keysOf(1) });

		expect(() => virtualizer.bind('list', { keys: [] })).toThrow(
			expect.objectContaining({ code: 'virtualizer-bound' })
		);

		first.destroy();

		const second = virtualizer.bind('grid', { keys: keysOf(1) });

		first.destroy();

		expect(() => virtualizer.bind('list', { keys: [] })).toThrow(
			expect.objectContaining({ code: 'virtualizer-bound' })
		);

		second.destroy();
	});

	test('leaves the virtualizer free when binding fails', async () => {
		const failure = new Error('no estimate');
		let failing = true;
		const virtualizer = create({
			estimateSize: () => {
				if (failing) throw failure;

				return 40;
			}
		});

		expect(() => virtualizer.bind('list', { keys: keysOf(10) })).toThrow(failure);
		await new Promise(requestAnimationFrame);

		failing = false;

		const binding = virtualizer.bind('list', { keys: keysOf(10) });

		expect(indexesOf(binding)).toEqual([0, 1, 2]);

		binding.destroy();
	});

	test('estimates sizes for the layout it was bound with', () => {
		const virtualizer = create({
			estimateSize: (index, layout) => (layout === 'grid' ? 100 : 10 + index)
		});
		const list = virtualizer.bind('list', { keys: keysOf(3) });

		expect(get(list.window).totalSize).toBe(33);

		list.destroy();

		const grid = virtualizer.bind('grid', { keys: keysOf(3) });

		expect(get(grid.window).totalSize).toBe(300);

		grid.destroy();
	});
});

describe('update', () => {
	test('publishes new rows', () => {
		const binding = create().bind('list', { keys: keysOf(2, 'before') });

		binding.update({ keys: keysOf(4, 'after') });

		expect(get(binding.window).items[0].key).toBe('after-0');
		expect(get(binding.window).totalSize).toBe(160);

		binding.destroy();
	});

	test('follows a list that shrinks below the range and empties', () => {
		const binding = create({ initialOffset: 2000 }).bind('list', { keys: keysOf(100) });

		expect(indexesOf(binding)).toEqual([50, 51, 52]);

		binding.update({ keys: keysOf(5) });
		expect(indexesOf(binding)).toEqual([2, 3, 4]);
		expect(get(binding.window).after).toBe(0);

		binding.update({ keys: [] });
		expect(get(binding.window)).toMatchObject({ items: [], totalSize: 0, before: 0, after: 0 });

		binding.destroy();
	});

	test('keeps the pinned row and its neighbours in the range and drops them when it no longer exists', () => {
		const keys = keysOf(100);
		const binding = create().bind('list', { keys, pinnedIndex: 50 });

		expect(indexesOf(binding)).toEqual([0, 1, 2, 49, 50, 51]);
		expect(get(binding.window)).toMatchObject({ betweenAfter: 2, between: 46 * 40 });

		binding.update({ keys, pinnedIndex: 60 });
		expect(indexesOf(binding)).toEqual([0, 1, 2, 59, 60, 61]);

		binding.update({ keys: keysOf(10), pinnedIndex: 60 });
		expect(indexesOf(binding)).toEqual([0, 1, 2]);

		binding.destroy();
	});

	test('keeps measured sizes by key when rows are added at either end', () => {
		const binding = create().bind('list', { keys: keysOf(3) });
		const element = rowElement(90);
		const release = binding.measure(0)(element);

		expect(get(binding.window).totalSize).toBe(170);

		binding.update({ keys: ['new-first', ...keysOf(3), 'new-last'] });

		expect(get(binding.window).items[1]).toMatchObject({ key: 'item-0', size: 90 });
		expect(get(binding.window).totalSize).toBe(250);

		release?.();
		binding.destroy();
		element.remove();
	});

	test('does nothing once destroyed', () => {
		const binding = create().bind('list', { keys: keysOf(2) });
		const element = rowElement(90);

		binding.destroy();

		const published = get(binding.window);

		binding.update({ keys: keysOf(50) });
		binding.root(element);
		binding.measure(0)(element);

		expect(get(binding.window)).toBe(published);

		element.remove();
	});
});

describe('measure', () => {
	test('returns one attachment per index while it is attached', () => {
		const binding = create().bind('list', { keys: keysOf(2) });
		const element = rowElement(40);
		const attachment = binding.measure(0);
		const release = attachment(element);

		expect(binding.measure(0)).toBe(attachment);

		release?.();

		expect(binding.measure(0)).not.toBe(attachment);

		binding.destroy();
		element.remove();
	});

	test('stops observing a row that is detached but stays in the document', async () => {
		const unobserve = vi.spyOn(ResizeObserver.prototype, 'unobserve');
		const binding = create().bind('list', { keys: keysOf(2) });
		const element = rowElement(90);
		const release = binding.measure(0)(element);

		await new Promise(requestAnimationFrame);
		release?.();

		expect(element.isConnected).toBe(true);
		expect(unobserve).toHaveBeenCalledWith(element);

		unobserve.mockRestore();
		binding.destroy();
		element.remove();
	});

	test('keeps the last size of a row that is hidden', () => {
		const binding = create().bind('list', { keys: keysOf(2) });
		const element = rowElement(90);

		element.style.display = 'none';

		const release = binding.measure(0)(element);

		expect(get(binding.window).totalSize).toBe(80);

		release?.();
		binding.destroy();
		element.remove();
	});
});

describe('destroy', () => {
	test('releases every listener and observed element, whoever is detached later', async () => {
		const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
		const disconnect = vi.spyOn(ResizeObserver.prototype, 'disconnect');
		const list = rowElement(100);
		const row = rowElement(40);
		const late = rowElement(40);
		const added = vi.spyOn(list, 'addEventListener');
		const removed = vi.spyOn(list, 'removeEventListener');
		const binding = create().bind('list', { keys: keysOf(10) });

		binding.root(list);
		binding.measure(0)(row);
		await new Promise(requestAnimationFrame);
		binding.measure(1)(late);
		binding.destroy();
		await new Promise(requestAnimationFrame);

		expect(new Set(observe.mock.calls.map(([element]) => element))).toEqual(new Set([list, row]));
		expect(disconnect.mock.contexts).toContain(observe.mock.contexts.at(-1));
		expect(added).toHaveBeenCalled();
		expect(removed.mock.calls.map(([type]) => type).sort()).toEqual(
			added.mock.calls.map(([type]) => type).sort()
		);

		vi.restoreAllMocks();

		for (const element of [list, row, late]) element.remove();
	});
});
