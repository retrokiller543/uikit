import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
	centre,
	firePointer,
	mountSortable,
	type MountOptions
} from '../../test/sortable-fixtures.js';

let host: HTMLElement;

beforeEach(() => {
	host = document.createElement('div');
	document.body.append(host);
});

afterEach(() => {
	vi.restoreAllMocks();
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

	element.style.height = '3000px';

	return element;
}

/** Picks the first item up by its centre and moves it 10px down. */
function dragFirst(options: MountOptions = {}) {
	const list = mountSortable({ parent: host, ...options });
	const item = list.items.get('a')!;
	const start = centre(item);
	const pointer = { x: start.x, y: start.y + 10 };

	firePointer(item, 'pointerdown', start);
	firePointer(item, 'pointermove', pointer);

	return { ...list, item, pointer };
}

test('scrolling the window during a drag moves the drop position with the list', async () => {
	const { item, pointer, order, unmount } = dragFirst();
	host.append(spacer());

	await scrollAndWait(() => window.scrollBy(0, 80));

	expect(centre(item).y).toBeCloseTo(pointer.y, 0);
	firePointer(item, 'pointerup', pointer);
	expect(order()).toBe('bcad');
	unmount();
});

test('scrolling an ancestor during a drag moves the drop position with the list', async () => {
	host.style.cssText = 'height: 150px; overflow: auto';
	const { item, pointer, order, unmount } = dragFirst();
	host.append(spacer());

	await scrollAndWait(() => host.scrollBy(0, 80));

	expect(centre(item).y).toBeCloseTo(pointer.y, 0);
	firePointer(item, 'pointerup', pointer);
	expect(order()).toBe('bcad');
	unmount();
});

test('scrolling the list itself during a drag moves the drop position with its content', async () => {
	const { zone, item, pointer, order, unmount } = dragFirst({
		zoneStyle: 'width: 200px; height: 80px; overflow: auto'
	});

	await scrollAndWait(() => zone.scrollBy(0, 80));

	expect(centre(item).y).toBeCloseTo(pointer.y, 0);
	firePointer(item, 'pointerup', pointer);
	expect(order()).toBe('bcad');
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

test('listens for scrolling only while a pointer drags', () => {
	const added = vi.spyOn(document, 'addEventListener');
	const removed = vi.spyOn(document, 'removeEventListener');
	const { item, pointer, unmount } = dragFirst();
	const scrollCalls = (spy: typeof added | typeof removed) =>
		spy.mock.calls.filter(([type]) => type === 'scroll');

	expect(scrollCalls(added)).toHaveLength(1);
	expect(scrollCalls(added)[0][2]).toMatchObject({ capture: true, passive: true });
	expect(scrollCalls(removed)).toHaveLength(0);

	firePointer(item, 'pointerup', pointer);
	expect(scrollCalls(removed)).toEqual(scrollCalls(added));
	unmount();
});
