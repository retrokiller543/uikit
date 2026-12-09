import {
	createDraggable,
	distance,
	type DragEvent,
	type DraggableController,
	type Point
} from '@tosic/uikit-core/attachments';
import { SvelteMap } from 'svelte/reactivity';
import { autoScrollStep, resolveAutoScroll, scrollExtent } from './autoScroll.js';
import {
	createLiveRegion,
	markTarget,
	paintItem,
	resetItem,
	snapshotOffset,
	type InlineProperty
} from './dom.js';
import { calculateOffsets, linearIndexAt, wrappedIndexAt } from './geometry.js';
import { keyAction, prepareKeyboardSource, rtl } from './keyboard.js';
import { createSortableRegistry } from './registry.js';
import type {
	ReorderIntent,
	SortableController,
	SortableId,
	SortableInput,
	SortableOptions,
	SortableVisualState
} from './types.js';
import './sortable.css';

/** Why an `active` visual change fired: drag start, pointer move or auto-scroll, or a keyboard step. */
type ActiveReason = 'start' | 'move' | 'preview';
/** Why a drag ended: committed, cancelled, torn down, or its item or zone left the DOM. */
type IdleReason = 'drop' | 'cancel' | 'destroyed' | 'item-detached' | 'zone-detached';

function read<T>(value: T | (() => T) | undefined): T | undefined {
	return typeof value === 'function' ? (value as () => T)() : value;
}

/**
 * Creates DOM-geometry-based pointer and keyboard sorting. Do not combine it directly with a
 * virtual `DataList` or `DataGrid`: offscreen items are unmounted, and overscan cannot supply
 * complete geometry or make pointer reorder correct.
 *
 * The sortable never mutates your data: it previews a drop position while dragging and, on drop,
 * asks `options.order` to apply the move. Attach `zone` to the list container, `item(id)` to each
 * item and, optionally, `handle(id)` to a grip inside the item (with a handle, only the handle
 * starts a drag). Keyboard: Space or Enter on the focused item or handle picks it up, the
 * orientation's arrow keys step it (reversed in a horizontal list under `dir="rtl"`), Space or
 * Enter drops and Escape cancels; progress is announced through a polite live region. Dragging is disabled while a move is pending.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 * 	import { createOrderController, createSortable } from '@tosic/uikit-svelte/attachments';
 *
 * 	let todos = $state([{ id: 1, title: 'Write' }, { id: 2, title: 'Ship' }]);
 * 	const order = createOrderController({
 * 		items: () => todos.map((todo) => todo.id),
 * 		move: ({ activeId, toIndex }) => {
 * 			const item = todos.find((todo) => todo.id === activeId)!;
 * 			todos = todos.filter((todo) => todo !== item);
 * 			todos.splice(toIndex, 0, item);
 * 		}
 * 	});
 * 	const sortable = createSortable({ order, label: (id) => todos.find((t) => t.id === id)!.title });
 * </script>
 *
 * <ul {@attach sortable.zone}>
 * 	{#each todos as todo (todo.id)}
 * 		<li {@attach sortable.item(todo.id)}>{todo.title}</li>
 * 	{/each}
 * </ul>
 * ```
 */
export function createSortable<Id extends SortableId>(
	options: SortableOptions<Id>
): SortableController<Id> {
	const orientation = () => read(options.orientation) ?? 'vertical';
	const layout = () => read(options.layout) ?? 'linear';
	const visual = () => read(options.visual) ?? 'default';
	const disabled = () => options.order.pending || Boolean(read(options.disabled));
	const dragDisabled = (id: Id) => disabled() || options.canDrag?.(id) === false;
	const label = (id: Id) => options.label?.(id) ?? String(id);
	const ids = () => options.order.ids;

	let zone: HTMLElement | undefined;
	let liveRegion: HTMLElement | undefined;
	let activeId: Id | undefined;
	let previewIndex: number | undefined;
	let keyboardPicked = false;
	let input: SortableInput | undefined;
	let movement: Point = { x: 0, y: 0 };
	let rects = new SvelteMap<Id, DOMRectReadOnly>();
	let offsets: ReadonlyMap<Id, Point> = new Map();
	let originalProperties = new Map<HTMLElement, ReadonlyMap<string, InlineProperty>>();
	let visualState: SortableVisualState<Id> | undefined;
	let pointer: Point | undefined;
	let autoScrollFrame: number | undefined;
	let scrollCompensation: Point = { x: 0, y: 0 };
	let scrollBounds: Point = { x: 0, y: 0 };

	const draggables = new SvelteMap<Id, DraggableController>();
	const registry = createSortableRegistry<Id>(draggable, attachKeyboard, (id) => {
		if (activeId === id) cancel('item-detached');
	});
	const nodes = registry.nodes;
	const autoScrollSettings = () => resolveAutoScroll(read(options.autoScroll));

	function announce(message: string): void {
		if (!liveRegion) return;

		liveRegion.textContent = '';
		queueMicrotask(() => {
			if (liveRegion) liveRegion.textContent = message;
		});
	}

	function indexAt(id: Id, x: number, y: number): number {
		const others = ids().filter((candidate) => candidate !== id);

		if (layout() === 'wrapped') return wrappedIndexAt(others, rects, rects.get(id), movement);

		const currentOrientation = orientation();
		const rtl =
			currentOrientation === 'horizontal' && zone
				? getComputedStyle(zone).direction === 'rtl'
				: false;
		const rectOf = (candidate: Id) => {
			const node = nodes.get(candidate);

			return node ? (rects.get(candidate) ?? node.getBoundingClientRect()) : undefined;
		};

		return linearIndexAt(others, rectOf, currentOrientation, rtl, { x, y });
	}

	function captureRects(): void {
		rects = new SvelteMap();
		originalProperties = new Map();

		for (const id of ids()) {
			const node = nodes.get(id);

			if (!node) continue;
			rects.set(id, node.getBoundingClientRect());
			originalProperties.set(node, snapshotOffset(node));
		}
	}

	function shiftRects(delta: Point): void {
		for (const [id, rect] of rects) {
			rects.set(id, new DOMRect(rect.x - delta.x, rect.y - delta.y, rect.width, rect.height));
		}
	}

	function runAutoScroll(): void {
		autoScrollFrame = undefined;
		const settings = autoScrollSettings();

		if (!settings || !zone || !pointer || activeId === undefined) return;

		const delta = autoScrollStep(zone, pointer, orientation(), settings, scrollBounds);

		if (!delta) return;

		scrollCompensation = { x: scrollCompensation.x + delta.x, y: scrollCompensation.y + delta.y };
		movement = { x: movement.x + delta.x, y: movement.y + delta.y };
		shiftRects(delta);
		preview(activeId, indexAt(activeId, pointer.x, pointer.y), 'move');
		autoScrollFrame = requestAnimationFrame(runAutoScroll);
	}

	function stopAutoScroll(): void {
		if (autoScrollFrame !== undefined) cancelAnimationFrame(autoScrollFrame);
		autoScrollFrame = undefined;
		pointer = undefined;
		scrollCompensation = { x: 0, y: 0 };
		scrollBounds = { x: 0, y: 0 };
	}

	function projectVisual(intent: ReorderIntent<Id>, reason: ActiveReason): void {
		if (activeId === undefined || !input) return;

		const activeElement = nodes.get(activeId);
		const activeRect = rects.get(activeId);

		if (!activeElement || !activeRect) return;

		offsets = calculateOffsets(ids(), intent, rects, movement);

		for (const [id, node] of nodes) {
			paintItem(node, offsets.get(id) ?? { x: 0, y: 0 }, id === activeId);
		}
		markTarget(
			intent.beforeId === undefined ? undefined : nodes.get(intent.beforeId),
			intent.afterId === undefined ? undefined : nodes.get(intent.afterId)
		);

		visualState = {
			input,
			activeId,
			activeElement,
			activeRect,
			intent,
			movement: { ...movement },
			rects,
			offsets
		};
		try {
			options.onVisualChange?.({ phase: 'active', reason, state: visualState });
		} catch (error) {
			cancel();
			throw error;
		}
	}

	function preview(id: Id, index: number, reason: ActiveReason = 'preview'): void {
		activeId = id;
		previewIndex = Math.min(Math.max(0, index), Math.max(0, ids().length - 1));
		const intent = options.order.intent(id, previewIndex);

		zone?.setAttribute('data-ui-sortable-active', String(id));
		zone?.setAttribute('data-ui-sortable-input', input ?? 'pointer');
		zone?.setAttribute('data-ui-sortable-visual', visual());
		projectVisual(intent, reason);
		try {
			options.onPreview?.(intent);
		} catch (error) {
			cancel();
			throw error;
		}
	}

	function clearVisual(reason: IdleReason): void {
		const previous = visualState;
		stopAutoScroll();

		for (const node of nodes.values()) resetItem(node, originalProperties.get(node));
		zone?.removeAttribute('data-ui-sortable-active');
		zone?.removeAttribute('data-ui-sortable-input');

		visualState = undefined;
		rects = new SvelteMap();
		offsets = new Map();
		originalProperties = new Map();
		movement = { x: 0, y: 0 };
		input = undefined;

		if (previous) options.onVisualChange?.({ phase: 'idle', reason, previous });
	}

	function cancel(reason: IdleReason = 'cancel'): void {
		for (const draggable of draggables.values()) draggable.cancel();
		clearVisual(reason);
		activeId = undefined;
		previewIndex = undefined;
		keyboardPicked = false;
	}

	async function commit(): Promise<void> {
		if (activeId === undefined || previewIndex === undefined) return;

		const id = activeId;
		const index = previewIndex;
		const intent = options.order.intent(id, index);

		cancel('drop');

		try {
			await options.order.move(id, index);
			announce(`${label(id)} moved to position ${index + 1} of ${ids().length}.`);
		} catch (error) {
			announce(`${label(id)} could not be moved.`);
			options.onError?.(error, intent);
		}
	}

	function start(id: Id, by: SortableInput): void {
		input = by;
		movement = { x: 0, y: 0 };
		if (by === 'pointer') {
			scrollCompensation = { x: 0, y: 0 };
			scrollBounds = scrollExtent(zone);
		}
		captureRects();
		preview(id, ids().indexOf(id), 'start');
	}

	function draggable(id: Id): DraggableController {
		let controller = draggables.get(id);

		if (controller) return controller;

		controller = createDraggable({
			data: id,
			activation: () => distance(read(options.activationDistance) ?? 5),
			disabled: () => dragDisabled(id),
			pointerTypes: options.pointerTypes,
			preventFocusOnPointerDown: options.preventFocusOnPointerDown,
			surface: () => zone,
			onStart: () => start(id, 'pointer'),
			onMove: (event: DragEvent<Id>) => {
				const { x, y } = event.coordinates.viewport;

				movement = {
					x: event.movement.x + scrollCompensation.x,
					y: event.movement.y + scrollCompensation.y
				};
				pointer = event.coordinates.viewport;
				if (autoScrollFrame === undefined && autoScrollSettings()) {
					autoScrollFrame = requestAnimationFrame(runAutoScroll);
				}
				preview(id, indexAt(id, x, y), 'move');
			},
			onEnd: () => void commit(),
			onCancel: () => cancel()
		});
		draggables.set(id, controller);

		return controller;
	}

	function attachKeyboard(id: Id, element: HTMLElement, handle: boolean): () => void {
		const restore = prepareKeyboardSource(element, handle, label(id));
		const position = () => `${previewIndex! + 1} of ${ids().length}`;
		const keydown = (event: KeyboardEvent) => {
			if (dragDisabled(id) || event.target !== element) return;

			const action = keyAction(
				event.key,
				orientation(),
				keyboardPicked,
				activeId === id,
				rtl(element)
			);

			if (action === undefined) return;

			event.preventDefault();

			if (action === 'pick') {
				keyboardPicked = true;
				start(id, 'keyboard');
				announce(`${label(id)} picked up. Position ${position()}.`);
			} else if (action === 'drop') {
				void commit();
			} else if (action === 'cancel') {
				cancel();
				announce(`${label(id)} move cancelled.`);
			} else {
				preview(id, previewIndex! + action);
				announce(`${label(id)} preview position ${position()}.`);
			}
		};

		element.addEventListener('keydown', keydown);

		return () => {
			element.removeEventListener('keydown', keydown);
			restore();
		};
	}

	return {
		get disabled() {
			return disabled();
		},
		zone: (element) => {
			zone = element;
			element.setAttribute('data-ui-sortable-zone', '');
			element.setAttribute('data-ui-sortable-visual', visual());
			liveRegion = createLiveRegion(element);

			return () => {
				cancel('zone-detached');
				liveRegion?.remove();
				liveRegion = undefined;
				element.removeAttribute('data-ui-sortable-zone');
				element.removeAttribute('data-ui-sortable-visual');

				if (zone === element) zone = undefined;
			};
		},
		item: registry.item,
		handle: registry.handle,
		async move(id, offset) {
			await options.order.move(id, ids().indexOf(id) + offset);
		},
		cancel,
		destroy() {
			cancel('destroyed');
			registry.destroy();

			for (const draggable of draggables.values()) draggable.destroy();
			draggables.clear();
			liveRegion?.remove();
			liveRegion = undefined;
			zone = undefined;
		}
	};
}
