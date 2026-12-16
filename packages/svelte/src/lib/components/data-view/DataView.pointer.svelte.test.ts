import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	accounts,
	cleanupCollections,
	type Account
} from '../../test/collection-fixtures.svelte.js';
import { handleElement, itemLabel, items, names } from '../../test/data-view-fixtures.js';
import { centre, drag, firePointer } from '../../test/sortable-fixtures.js';
import DataViewTestHost from './DataViewTestHost.svelte';

afterEach(cleanupCollections);

const moved = (toIndex: number) =>
	expect.objectContaining({ intent: expect.objectContaining({ toIndex }) });

test.each([
	['handle', true],
	['item', { pointer: 'item' as const }]
])('a touch drag that starts on the handle moves the item in pointer mode %s', async (_, mode) => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		reorderable: mode,
		itemLabel,
		onreorder,
		style: 'width: 600px'
	});

	await drag(handleElement(screen, 'Household'), items(screen)[2], { type: 'touch' });

	await expect.poll(() => names(screen)).toEqual(['Travel', 'Savings', 'Household']);
	expect(onreorder).toHaveBeenCalledExactlyOnceWith(moved(2));
});

test('an item keeps touch scrolling in item mode', async () => {
	const screen = await render(DataViewTestHost, { reorderable: { pointer: 'item' }, itemLabel });

	for (const item of items(screen)) {
		expect(getComputedStyle(item).touchAction).toBe('auto');
	}
});

test('a grid drag under dir="rtl" stores the index of the item passed', async () => {
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		layout: 'grid',
		dir: 'rtl',
		style: 'width: 900px',
		reorderable: true,
		itemLabel,
		onreorder
	});
	const [first, , last] = items(screen);
	const source = handleElement(screen, 'Household');
	const end = { x: centre(last).x - 5, y: centre(last).y };

	expect(last.getBoundingClientRect().left).toBeLessThan(first.getBoundingClientRect().left);
	firePointer(source, 'pointerdown', centre(source));
	firePointer(source, 'pointermove', end);
	firePointer(source, 'pointerup', end);

	await expect.poll(() => onreorder.mock.calls.length).toBe(1);
	expect(onreorder).toHaveBeenCalledWith(moved(2));
});

test('scrolling the window during a drag keeps the target under the pointer', async () => {
	const rows: Account[] = Array.from({ length: 150 }, (_, index) => ({
		...accounts[0],
		id: index + 1,
		name: `Account ${index + 1}`
	}));
	const onreorder = vi.fn();
	const screen = await render(DataViewTestHost, {
		items: rows,
		reorderable: true,
		itemLabel,
		onreorder
	});
	const source = handleElement(screen, 'Account 1');
	const start = centre(source);

	firePointer(source, 'pointerdown', start);
	firePointer(source, 'pointermove', { x: start.x, y: start.y + 10 });
	window.scrollTo(0, 300);
	await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
	expect(window.scrollY).toBeGreaterThan(0);

	const at = { x: start.x, y: window.innerHeight / 2 };
	const under = document.elementFromPoint(at.x, at.y)!.closest('[data-ui-data-view-item]')!;
	const expected = items(screen).indexOf(under);

	expect(expected).toBeGreaterThan(8);
	firePointer(source, 'pointermove', at);
	firePointer(source, 'pointerup', at);

	await expect.poll(() => onreorder.mock.calls.length).toBe(1);
	expect(onreorder).toHaveBeenCalledWith(moved(expected));
	window.scrollTo(0, 0);
});
