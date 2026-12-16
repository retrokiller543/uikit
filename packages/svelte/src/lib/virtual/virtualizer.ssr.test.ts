import { get } from 'svelte/store';
import { expect, test } from 'vitest';
import { createVirtualizer } from './virtualizer.js';

const keys = Array.from({ length: 100 }, (_, index) => `item-${index}`);

test('publishes the range of the initial rect and offset without browser globals', () => {
	const virtualizer = createVirtualizer({
		estimateSize: () => 40,
		initialRect: { width: 320, height: 120 },
		initialOffset: 400,
		overscan: 0
	});
	const binding = virtualizer.bind('list', { keys });
	const window = get(binding.window);

	expect(typeof document).toBe('undefined');
	expect(virtualizer.hasInitialRange).toBe(true);
	expect(window.items.map((item) => item.key)).toEqual(['item-10', 'item-11', 'item-12']);
	expect(window.totalSize).toBe(4000);
	expect(window.before).toBe(400);

	binding.destroy();
});

test('publishes no range without an initial rect', () => {
	const virtualizer = createVirtualizer({ estimateSize: () => 40 });
	const binding = virtualizer.bind('list', { keys });
	const window = get(binding.window);

	expect(virtualizer.hasInitialRange).toBe(false);
	expect(window.items).toEqual([]);
	expect(window.totalSize).toBe(4000);

	binding.destroy();
});
