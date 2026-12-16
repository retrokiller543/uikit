import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectNoReportedErrors } from '../test/reported-errors.js';
import { sizesDelivered } from '../test/virtual-fixtures.js';
import { createVirtualizer, type VirtualizerOptions } from './virtualizer.js';
import VirtualListHost from './VirtualListHost.svelte';

const items = Array.from({ length: 300 }, (_, index) => `item-${index}`);

expectNoReportedErrors();

function create(options: Partial<VirtualizerOptions> = {}) {
	return createVirtualizer({ estimateSize: () => 20, overscan: 0, ...options });
}

function list(): HTMLElement {
	return document.querySelector<HTMLElement>('[data-testid="list"]')!;
}

function item(name: string): HTMLElement | null {
	return document.querySelector<HTMLElement>(`[data-item="${name}"]`);
}

function renderedItems(): string[] {
	return [...document.querySelectorAll<HTMLElement>('[data-item]')].map(
		(element) => element.dataset.item!
	);
}

function topOf(name: string): number {
	return item(name)!.getBoundingClientRect().top - list().getBoundingClientRect().top;
}

async function scrollTo(top: number, name: string): Promise<void> {
	list().scrollTop = top;
	await vi.waitFor(() => expect(item(name)).not.toBeNull());
}

describe('a mounted list', () => {
	test('renders the range in view and moves it on scroll', async () => {
		await render(VirtualListHost, { virtualizer: create(), items });

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 5)));
		expect(list().scrollHeight).toBe(6000);

		await scrollTo(2000, 'item-100');

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(100, 105)));
		expect(topOf('item-100')).toBe(0);
		expect(list().scrollHeight).toBe(6000);
	});

	test('reads the gap of the rendered list', async () => {
		await render(VirtualListHost, { virtualizer: create(), items, gap: 5 });

		await vi.waitFor(() => expect(list().scrollHeight).toBe(300 * 25 - 5));

		await scrollTo(2500, 'item-100');

		await vi.waitFor(() => expect(topOf('item-100')).toBe(0));
		expect(list().scrollHeight).toBe(300 * 25 - 5);
	});

	test('reads the gap again when the list is resized', async () => {
		await render(VirtualListHost, { virtualizer: create(), items });
		await sizesDelivered();

		list().style.rowGap = '5px';
		list().style.height = '60px';

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 3)));
		await vi.waitFor(() => expect(list().scrollHeight).toBe(300 * 25 - 5));
	});

	test('reads a gap again that an inherited value changed without resizing anything', async () => {
		document.body.style.setProperty('--test-gap', '0px');
		onTestFinished(() => {
			document.body.style.removeProperty('--test-gap');
		});
		await render(VirtualListHost, { virtualizer: create(), items });
		list().style.rowGap = 'var(--test-gap)';
		await sizesDelivered();

		document.body.style.setProperty('--test-gap', '5px');
		await scrollTo(2500, 'item-100');

		await vi.waitFor(() => expect(topOf('item-100')).toBe(0));
		expect(list().scrollHeight).toBe(300 * 25 - 5);
	});

	test('keeps the pinned item and its neighbours mounted while the range moves and items are prepended', async () => {
		const screen = await render(VirtualListHost, {
			virtualizer: create(),
			items,
			pinned: 'item-2'
		});

		await vi.waitFor(() => expect(item('item-2')).not.toBeNull());

		const pinned = item('item-2');

		await scrollTo(2000, 'item-100');
		await vi.waitFor(() =>
			expect(renderedItems()).toEqual([...items.slice(1, 4), ...items.slice(100, 105)])
		);
		expect(topOf('item-100')).toBe(0);
		expect(item('item-2')).toBe(pinned);

		await screen.rerender({ items: ['new-0', 'new-1', ...items] });

		await vi.waitFor(() =>
			expect(renderedItems()).toEqual([...items.slice(1, 4), ...items.slice(98, 103)])
		);
		expect(item('item-2')).toBe(pinned);
		expect(topOf('item-98')).toBe(0);
	});

	test('follows a list that shrinks below the range', async () => {
		const screen = await render(VirtualListHost, { virtualizer: create(), items });

		await scrollTo(4000, 'item-200');
		await screen.rerender({ items: items.slice(0, 10) });

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(5, 10)));
		expect(list().scrollHeight).toBe(200);

		await screen.rerender({ items: [] });

		await vi.waitFor(() => expect(renderedItems()).toEqual([]));
	});

	test('renders more rows when measured ones are smaller than the estimate, or shrink', async () => {
		const screen = await render(VirtualListHost, {
			virtualizer: create({ estimateSize: () => 50 }),
			items,
			heightOf: () => 25
		});

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 4)));
		await sizesDelivered();

		await screen.rerender({ heightOf: () => 10 });

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 10)));
		await sizesDelivered();
	});

	test('keeps what is in view in place when a row above it turns out taller', async () => {
		await render(VirtualListHost, {
			virtualizer: create({ initialOffset: 2000 }),
			items,
			heightOf: (name: string) => (name === 'item-99' ? 60 : 20)
		});

		await vi.waitFor(() => expect(topOf('item-100')).toBe(0));

		list().scrollTop -= 5;

		await vi.waitFor(() => expect(item('item-99')).not.toBeNull());
		await vi.waitFor(() => expect(topOf('item-100')).toBe(5));
	});
});

describe('a mounted grid', () => {
	test('regroups into other columns without remounting items', async () => {
		const warn = vi.spyOn(console, 'warn');
		const screen = await render(VirtualListHost, {
			virtualizer: create(),
			items,
			layout: 'grid',
			columns: 3
		});

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 15)));
		expect(list().scrollHeight).toBe(2000);

		const regrouped = items.slice(0, 10).map(item);

		await screen.rerender({ columns: 2 });

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 10)));
		expect(list().scrollHeight).toBe(3000);
		expect(items.slice(0, 10).every((name, index) => item(name) === regrouped[index])).toBe(true);

		await screen.rerender({ heightOf: () => 25 });

		await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(0, 8)));
		expect(list().scrollHeight).toBe(5 * 25 + 145 * 20);
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});
});

test('serves both layouts in turn, keeping the items they share and the scroll position', async () => {
	const screen = await render(VirtualListHost, { virtualizer: create(), items });

	await scrollTo(1000, 'item-50');

	const shared = item('item-50');

	await screen.rerender({ layout: 'grid' });

	await vi.waitFor(() => expect(renderedItems()).toEqual(items.slice(50, 55)));
	expect(item('item-50')).toBe(shared);
	expect(list().scrollTop).toBe(1000);
});

test('starts at the position of a list that is already scrolled', async () => {
	const virtualizer = create();
	const element = document.createElement('div');
	const content = document.createElement('div');
	let indexes: number[] = [];

	element.style.cssText = 'height: 100px; overflow: auto';
	content.style.height = '6000px';
	element.append(content);
	document.body.append(element);
	element.scrollTop = 2000;

	const binding = virtualizer.bind('list', { keys: items });

	binding.root(element);
	binding.window.subscribe((window) => (indexes = window.items.map((row) => row.index)))();

	expect(element.scrollTop).toBe(2000);
	expect(indexes).toEqual([100, 101, 102, 103, 104]);

	binding.destroy();
	element.remove();
});
