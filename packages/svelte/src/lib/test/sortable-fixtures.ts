// Shared by the sortable test files; excluded from the package.
import type { Point, PointerType } from '@tosic/uikit-core/attachments';
import {
	createOrderController,
	createSortable,
	type SortableHandleOptions,
	type SortableItemOptions,
	type SortableOptions
} from '../attachments/sortable/index.js';

/** What a mounted list looks like and how its sortable is set up. */
export type MountOptions = Partial<Omit<SortableOptions<string>, 'order'>> & {
	ids?: string[];
	/** Inline style of the list; items are blocks 40px tall unless it lays them out otherwise. */
	zoneStyle?: string;
	itemStyle?: string;
	dir?: 'ltr' | 'rtl';
	/** Where the list goes. @default document.body */
	parent?: HTMLElement;
	/** Puts a handle button in every item. */
	handle?: SortableHandleOptions;
	item?: SortableItemOptions;
};

export function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

/** A list in the real document, laid out by the browser, whose order the sortable changes. */
export function mountSortable(options: MountOptions = {}) {
	const { ids = ['a', 'b', 'c', 'd'], zoneStyle, itemStyle, dir, parent, handle, item } = options;
	const zone = document.createElement('div');
	const items = new Map<string, HTMLElement>();
	const handles = new Map<string, HTMLButtonElement>();
	const itemCleanups = new Map<string, () => void>();
	let current = ids;
	const order = createOrderController<string>({
		items: () => current,
		move: ({ activeId, toIndex }) => {
			const next = current.filter((id) => id !== activeId);

			next.splice(toIndex, 0, activeId);
			current = next;
		}
	});
	const sortable = createSortable<string>({ activationDistance: 1, ...options, order });

	function detachItem(id: string): void {
		itemCleanups.get(id)?.();
		itemCleanups.delete(id);
	}

	/** Runs an item's attachment, as again after `detachItem`, without touching its handle. */
	function attachItem(id: string): void {
		const detach = sortable.item(id, item)(items.get(id)!);

		if (detach) itemCleanups.set(id, detach);
	}

	zone.dir = dir ?? 'ltr';
	zone.style.cssText = zoneStyle ?? 'width: 200px';
	(parent ?? document.body).append(zone);
	sortable.zone(zone);

	for (const id of ids) {
		const element = document.createElement('article');

		element.style.cssText = itemStyle ?? 'height: 40px';
		items.set(id, element);
		zone.append(element);
		attachItem(id);

		if (handle) {
			const button = document.createElement('button');

			handles.set(id, button);
			element.append(button);
			sortable.handle(id, handle)(button);
		}
	}

	return {
		sortable,
		zone,
		items,
		handles,
		attachItem,
		detachItem,
		/** The sortable's live region. */
		region: zone.nextElementSibling as HTMLElement,
		order: () => current.join(''),
		unmount() {
			sortable.destroy();
			zone.remove();
		}
	};
}

export function centre(element: Element): Point {
	const rect = element.getBoundingClientRect();

	return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

export function firePointer(
	element: Element,
	type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
	at: Point,
	pointerType: PointerType = 'mouse',
	pointerId = 1
): void {
	element.dispatchEvent(
		new PointerEvent(type, {
			pointerId,
			button: 0,
			clientX: at.x,
			clientY: at.y,
			pointerType,
			bubbles: true,
			cancelable: true
		})
	);
}

/**
 * Presses `element` at its centre and moves 10px down, far enough to start a drag. Returns both
 * points, the press and where the pointer is now.
 */
export function startDrag(
	element: Element,
	pointerType: PointerType = 'mouse',
	pointerId = 1
): { start: Point; pointer: Point } {
	const start = centre(element);
	const pointer = { x: start.x, y: start.y + 10 };

	firePointer(element, 'pointerdown', start, pointerType, pointerId);
	firePointer(element, 'pointermove', pointer, pointerType, pointerId);

	return { start, pointer };
}

/** Presses `source`, moves to the right edge of `target`, and releases there unless told not to. */
export async function drag(
	source: Element,
	target: Element,
	options: { release?: boolean; type?: PointerType } = {}
) {
	const { release = true, type = 'mouse' } = options;
	const end = { x: target.getBoundingClientRect().right - 2, y: centre(target).y };

	firePointer(source, 'pointerdown', centre(source), type);
	firePointer(source, 'pointermove', end, type);

	if (release) firePointer(source, 'pointerup', end, type);

	await Promise.resolve();
}

/** What the sortable attachment adds to the markup it is attached to. */
export const sortableMarkup = [
	'data-sortable-id',
	'data-ui-sortable-zone',
	'data-ui-sortable-visual',
	'data-ui-sortable-item',
	'data-ui-sortable-handle',
	'data-ui-sortable-has-handle',
	'data-ui-sortable-live',
	'data-ui-draggable',
	'data-ui-drag-handle'
];
