import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	centre,
	firePointer,
	mountSortable,
	startDrag,
	type MountOptions
} from '../../test/sortable-fixtures.js';
import type { SortableVisualState } from './index.js';

let host: HTMLElement;

beforeEach(() => {
	host = document.createElement('div');
	document.body.append(host);
});

afterEach(() => {
	host.remove();
	window.scrollTo(0, 0);
});

/** Scrolls for real and resolves once the browser has fired the `scroll` event. */
async function scrollAndWait(scroll: () => void): Promise<void> {
	const fired = new Promise((resolve) =>
		document.addEventListener('scroll', resolve, { capture: true, once: true })
	);

	scroll();
	await fired;
}

function spacer(): HTMLElement {
	const element = document.createElement('div');

	element.style.cssText = 'width: 3000px; height: 3000px';

	return element;
}

/** Picks the first item up by its centre and moves it 10px down. */
function dragFirst(options: MountOptions = {}) {
	const list = mountSortable({ parent: host, ...options });
	const item = list.items.get('a')!;

	return { ...list, item, pointer: startDrag(item).pointer };
}

const scrollers = {
	page: () => window,
	ancestor: () => host,
	list: (zone: HTMLElement) => zone
};

type ScrollCase = {
	name: string;
	/** What scrolls. */
	scroller: keyof typeof scrollers;
	by: [x: number, y: number];
	expected: string;
	hostStyle?: string;
	options?: MountOptions;
};

const scrollCases: ScrollCase[] = [
	{ name: 'the page', scroller: 'page', by: [0, 80], expected: 'bcad' },
	{
		name: 'an ancestor',
		scroller: 'ancestor',
		by: [0, 80],
		expected: 'bcad',
		hostStyle: 'height: 150px; overflow: auto'
	},
	{
		name: 'the list itself',
		scroller: 'list',
		by: [0, 80],
		expected: 'bcad',
		options: { zoneStyle: 'width: 200px; height: 80px; overflow: auto' }
	},
	{
		name: 'the page under a horizontal list',
		scroller: 'page',
		by: [110, 0],
		expected: 'bcad',
		options: {
			orientation: 'horizontal',
			zoneStyle: 'display: flex; width: 200px',
			itemStyle: 'width: 50px; height: 40px'
		}
	},
	{
		name: 'the page under a wrapped list',
		scroller: 'page',
		by: [60, 50],
		expected: 'bcdeaf',
		options: {
			layout: 'wrapped',
			ids: ['a', 'b', 'c', 'd', 'e', 'f'],
			zoneStyle: 'display: grid; grid-template-columns: repeat(3, 50px); width: 150px',
			itemStyle: 'height: 50px'
		}
	}
];

test.each(scrollCases)(
	'scrolling $name during a drag keeps the item and its drop position under the pointer',
	async ({ scroller, by, expected, hostStyle = '', options }) => {
		host.style.cssText = hostStyle;
		const { zone, item, pointer, order, unmount } = dragFirst(options);
		host.append(spacer());

		await scrollAndWait(() => scrollers[scroller](zone).scrollBy(...by));

		expect(centre(item).x).toBeCloseTo(pointer.x, 0);
		expect(centre(item).y).toBeCloseTo(pointer.y, 0);
		firePointer(item, 'pointerup', pointer);
		expect(order()).toBe(expected);
		unmount();
	}
);

test('scrolling during a keyboard pickup leaves movement and the rectangles alone', async () => {
	const states: SortableVisualState<string>[] = [];
	const { items, unmount } = mountSortable({
		parent: host,
		onVisualChange: (change) => {
			if (change.phase === 'active') states.push(change.state);
		}
	});
	const tops = () => [...states.at(-1)!.rects.values()].map((rect) => rect.top);
	host.append(spacer());

	items.get('a')!.focus();
	await userEvent.keyboard(' ');
	const picked = tops();
	await scrollAndWait(() => window.scrollBy(0, 80));
	expect(states).toHaveLength(1);
	await userEvent.keyboard('{ArrowDown}');

	expect(states).toHaveLength(2);
	expect(states[1].movement).toEqual({ x: 0, y: 0 });
	expect(tops()).toEqual(picked);
	unmount();
});

test('a move or release right after scrolling counts it before its scroll event fires', () => {
	const { item, pointer, order, unmount } = dragFirst();
	host.append(spacer());

	window.scrollBy(0, 40);
	firePointer(item, 'pointermove', pointer);
	expect(centre(item).y).toBeCloseTo(pointer.y, 0);

	window.scrollBy(0, 40);
	firePointer(item, 'pointerup', pointer);
	expect(order()).toBe('bcad');
	unmount();
});

test('auto-scroll counts once and keeps the dragged item under the pointer', async () => {
	const { zone, item, pointer, order, unmount } = dragFirst({
		zoneStyle: 'width: 200px; height: 80px; overflow: auto',
		autoScroll: true
	});
	const edge = { x: pointer.x, y: zone.getBoundingClientRect().bottom - 2 };

	firePointer(item, 'pointermove', edge);
	await vi.waitFor(() => expect(zone.scrollTop).toBe(80));

	expect(centre(item).y).toBeCloseTo(edge.y, 0);
	firePointer(item, 'pointerup', edge);
	expect(order()).toBe('bcda');
	unmount();
});

test('auto-scroll follows the pointer to the left end of a right-to-left list', async () => {
	const { zone, item, pointer, order, unmount } = dragFirst({
		dir: 'rtl',
		orientation: 'horizontal',
		zoneStyle: 'display: flex; width: 80px; overflow: auto',
		itemStyle: 'flex: none; width: 50px; height: 40px',
		autoScroll: true
	});
	const edge = { x: zone.getBoundingClientRect().left + 2, y: pointer.y };

	firePointer(item, 'pointermove', edge);
	await vi.waitFor(() => expect(zone.scrollLeft).toBe(-120));

	expect(centre(item).x).toBeCloseTo(edge.x, 0);
	firePointer(item, 'pointerup', edge);
	expect(order()).toBe('bcda');
	unmount();
});

test('auto-scroll in a right-to-left list steps back towards its start instead of jumping', async () => {
	const offsets: number[] = [];
	const { zone, item, pointer, unmount } = dragFirst({
		dir: 'rtl',
		orientation: 'horizontal',
		zoneStyle: 'display: flex; width: 80px; overflow: auto',
		itemStyle: 'flex: none; width: 50px; height: 40px',
		autoScroll: true
	});

	zone.addEventListener('scroll', () => offsets.push(zone.scrollLeft));
	zone.scrollLeft = -100;
	firePointer(item, 'pointermove', {
		x: zone.getBoundingClientRect().right - 2,
		y: pointer.y
	});
	await vi.waitFor(() => expect(zone.scrollLeft).toBe(0));

	expect(offsets.some((offset) => offset > -100 && offset < 0)).toBe(true);
	unmount();
});

test('scrolling reports a move during a drag and nothing once it has ended', async () => {
	const onVisualChange = vi.fn();
	const { item, pointer, unmount } = dragFirst({ onVisualChange });
	host.append(spacer());

	onVisualChange.mockClear();
	await scrollAndWait(() => window.scrollBy(0, 80));
	expect(onVisualChange).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({ phase: 'active', reason: 'move' })
	);

	firePointer(item, 'pointerup', pointer);
	onVisualChange.mockClear();
	await scrollAndWait(() => window.scrollBy(0, 80));
	expect(onVisualChange).not.toHaveBeenCalled();
	unmount();
});
