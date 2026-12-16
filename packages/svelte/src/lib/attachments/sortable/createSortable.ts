import {
	createDraggable,
	distance,
	type DragEvent,
	type DraggableController,
	type Point
} from '@tosic/uikit-core/attachments';
import { SvelteMap } from 'svelte/reactivity';
import { resolveAutoScroll } from './autoScroll.js';
import {
	createLiveRegion,
	markTarget,
	paintItem,
	resetItem,
	restingRect,
	snapshotOffset,
	type InlineProperty
} from './dom.js';
import { createDragScroll } from './dragScroll.js';
import { calculateOffsets, linearIndexAt, wrappedIndexAt } from './geometry.js';
import { keyAction, prepareKeyboardSource, rtl } from './keyboard.js';
import { read } from './read.js';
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
 * Enter drops and Escape cancels; progress is announced through a polite live region. One drag
 * runs at a time: a second pointer or a keyboard pickup cancels the drag before it, and the end of
 * a keyboard pickup is announced. Dragging is disabled while a move is pending.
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
	let pickedLabel: string | undefined;
	let input: SortableInput = 'pointer';
	let travel: Point = { x: 0, y: 0 };
	let scrolled: Point = { x: 0, y: 0 };
	let movement: Point = { x: 0, y: 0 };
	let rects = new SvelteMap<Id, DOMRectReadOnly>();
	let visualState: SortableVisualState<Id> | undefined;

	const originals = new Map<HTMLElement, ReadonlyMap<string, InlineProperty>>();
	const draggables = new SvelteMap<Id, DraggableController>();
	const registry = createSortableRegistry<Id>(
		draggable,
		attachKeyboard,
		(id) => {
			if (activeId === id) cancel('item-detached');
		},
		() => read(options.pointerTypes)
	);
	const nodes = registry.nodes;
	const scroll = createDragScroll(
		orientation,
		() => resolveAutoScroll(read(options.autoScroll)),
		shiftRects,
		trackPointer
	);

	function positionText(index: number): string {
		const { position, total } = options.announcedPosition?.(index) ?? {
			position: index + 1,
			total: ids().length
		};

		return `${position} of ${total}`;
	}

	function announce(message: string): void {
		if (!liveRegion) return;

		liveRegion.textContent = '';
		queueMicrotask(() => {
			if (liveRegion) liveRegion.textContent = message;
		});
	}

	function indexAt(id: Id, pointer: Point): number {
		const others = ids().filter((candidate) => candidate !== id);
		const reversed = zone !== undefined && rtl(zone);

		if (layout() === 'wrapped') {
			return wrappedIndexAt(others, rects, rects.get(id), reversed, movement);
		}

		const rectOf = (candidate: Id) => {
			const node = nodes.get(candidate);

			return node ? (rects.get(candidate) ?? node.getBoundingClientRect()) : undefined;
		};

		return linearIndexAt(others, rectOf, orientation(), reversed, pointer);
	}

	function captureRects(): void {
		rects = new SvelteMap();

		for (const id of ids()) {
			const node = nodes.get(id);

			if (node) rects.set(id, restingRect(node));
		}
	}

	function shiftRects(delta: Point): void {
		scrolled = { x: scrolled.x + delta.x, y: scrolled.y + delta.y };

		for (const [id, rect] of rects) {
			rects.set(id, new DOMRect(rect.x - delta.x, rect.y - delta.y, rect.width, rect.height));
		}
	}

	function trackPointer(pointer: Point): void {
		if (activeId === undefined) return;

		movement = { x: travel.x + scrolled.x, y: travel.y + scrolled.y };
		preview(activeId, indexAt(activeId, pointer), 'move');
	}

	/** Paints every item, first saving the offsets it had of its own for `cancel` to put back. */
	function projectVisual(intent: ReorderIntent<Id>, reason: ActiveReason): void {
		const id = intent.activeId;
		const activeElement = nodes.get(id);
		const activeRect = rects.get(id);

		if (!activeElement || !activeRect) return;

		const offsets = calculateOffsets(ids(), intent, rects, movement);

		for (const [itemId, node] of nodes) {
			if (!originals.has(node)) originals.set(node, snapshotOffset(node));

			paintItem(node, offsets.get(itemId) ?? { x: 0, y: 0 }, itemId === id);
		}

		markTarget(
			intent.beforeId === undefined ? undefined : nodes.get(intent.beforeId),
			intent.afterId === undefined ? undefined : nodes.get(intent.afterId)
		);

		visualState = {
			input,
			activeId: id,
			activeElement,
			activeRect,
			intent,
			movement: { ...movement },
			rects,
			offsets
		};
		options.onVisualChange?.({ phase: 'active', reason, state: visualState });
	}

	function preview(id: Id, index: number, reason: ActiveReason = 'preview'): void {
		activeId = id;
		previewIndex = Math.min(Math.max(0, index), Math.max(0, ids().length - 1));
		const intent = options.order.intent(id, previewIndex);

		zone?.setAttribute('data-ui-sortable-active', String(id));
		zone?.setAttribute('data-ui-sortable-input', input);
		zone?.setAttribute('data-ui-sortable-visual', visual());

		try {
			projectVisual(intent, reason);
			options.onPreview?.(intent);
		} catch (error) {
			cancel();
			throw error;
		}
	}

	/** Ends the drag in progress, if any. `starting` is the item whose own pointer drag takes over. */
	function cancel(reason: IdleReason = 'cancel', starting?: Id): void {
		const previous = visualState;
		const picked = pickedLabel;

		for (const [id, source] of draggables) {
			if (id !== starting) source.cancel();
		}

		for (const [node, original] of originals) resetItem(node, original);

		scroll.stop();
		originals.clear();
		zone?.removeAttribute('data-ui-sortable-active');
		zone?.removeAttribute('data-ui-sortable-input');
		visualState = undefined;
		activeId = undefined;
		previewIndex = undefined;
		pickedLabel = undefined;

		if (reason === 'cancel' && picked !== undefined) announce(`${picked} move cancelled.`);
		if (previous) options.onVisualChange?.({ phase: 'idle', reason, previous });
	}

	async function commit(): Promise<void> {
		if (activeId === undefined || previewIndex === undefined) return;

		const id = activeId;
		const index = previewIndex;
		const intent = options.order.intent(id, index);

		cancel('drop');

		try {
			await options.order.move(id, index);
		} catch (error) {
			announce(`${label(id)} could not be moved.`);
			options.onError?.(error, intent);

			return;
		}

		announce(`${label(id)} moved to position ${positionText(index)}.`);
	}

	/** Starts a drag, ending the one before it first so that its offsets are not measured. */
	function start(id: Id, by: SortableInput): void {
		const pointer = by === 'pointer';

		cancel('cancel', pointer ? id : undefined);
		input = by;
		travel = { x: 0, y: 0 };
		scrolled = { x: 0, y: 0 };
		movement = { x: 0, y: 0 };
		captureRects();

		if (pointer) scroll.start(zone);
		else pickedLabel = label(id);

		preview(id, ids().indexOf(id), 'start');
	}

	function draggable(id: Id): DraggableController {
		let controller = draggables.get(id);

		if (controller) return controller;

		controller = createDraggable({
			data: id,
			activation: () => distance(read(options.activationDistance) ?? 5),
			disabled: () => dragDisabled(id),
			pointerTypes: registry.pointerTypes,
			preventFocusOnPointerDown: options.preventFocusOnPointerDown,
			surface: () => zone,
			onStart: () => start(id, 'pointer'),
			onMove: (event: DragEvent<Id>) => {
				travel = event.movement;
				scroll.move(event.coordinates.viewport);
			},
			onEnd: () => {
				scroll.settle();
				void commit();
			},
			onCancel: () => cancel()
		});
		draggables.set(id, controller);

		return controller;
	}

	function attachKeyboard(id: Id, element: HTMLElement, handle: boolean): () => void {
		const restore = prepareKeyboardSource(element, handle, label(id));
		const keydown = (event: KeyboardEvent) => {
			if (dragDisabled(id) || event.target !== element) return;

			const action = keyAction(
				event.key,
				orientation(),
				pickedLabel !== undefined,
				activeId === id,
				rtl(zone ?? element)
			);

			if (action === undefined) return;

			event.preventDefault();

			if (action === 'pick') {
				start(id, 'keyboard');
				announce(`${pickedLabel} picked up. Position ${positionText(previewIndex!)}.`);
			} else if (action === 'drop') {
				void commit();
			} else if (action === 'cancel') {
				cancel();
			} else {
				preview(id, previewIndex! + action);
				announce(`${label(id)} preview position ${positionText(previewIndex!)}.`);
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
		cancel: () => cancel(),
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
