import type { Attachment } from 'svelte/attachments';
import { untrack } from 'svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import {
	createDraggable,
	distance,
	type DragEvent,
	type DraggableController,
	type Point
} from '@tosic/uikit-core/attachments';
import './sortable.css';

export type SortableId = string | number;
export type SortableOrientation = 'horizontal' | 'vertical';
export type SortableLayout = 'linear' | 'wrapped';
export type SortableInput = 'pointer' | 'keyboard';
export type SortableVisual = 'default' | 'none';
export type SortableAutoScrollOptions = {
	/** Distance from the zone edge that starts scrolling. @default 32 */
	edge?: number;
	/** Maximum pixels scrolled per animation frame. @default 18 */
	maxSpeed?: number;
};

export type ReorderIntent<Id extends SortableId> = {
	activeId: Id;
	fromIndex: number;
	toIndex: number;
	beforeId?: Id;
	afterId?: Id;
};

export type OrderMutation<Id extends SortableId> = (
	intent: ReorderIntent<Id>
) => void | Promise<unknown>;

export type OrderControllerOptions<Id extends SortableId> = {
	items: () => readonly Id[];
	move: OrderMutation<Id>;
};

export type OrderController<Id extends SortableId> = {
	readonly ids: readonly Id[];
	readonly pending: boolean;
	readonly error: unknown;
	move(activeId: Id, toIndex: number): Promise<void>;
	intent(activeId: Id, toIndex: number): ReorderIntent<Id>;
};

export type SortableVisualState<Id extends SortableId> = {
	input: SortableInput;
	activeId: Id;
	activeElement: HTMLElement;
	activeRect: DOMRectReadOnly;
	intent: ReorderIntent<Id>;
	movement: Point;
	rects: ReadonlyMap<Id, DOMRectReadOnly>;
	offsets: ReadonlyMap<Id, Point>;
};

export type SortableVisualChange<Id extends SortableId> =
	| {
			phase: 'active';
			reason: 'start' | 'move' | 'preview';
			state: SortableVisualState<Id>;
	  }
	| {
			phase: 'idle';
			reason: 'drop' | 'cancel' | 'destroyed' | 'item-detached' | 'zone-detached';
			previous: SortableVisualState<Id>;
	  };

type SortableActiveReason = 'start' | 'move' | 'preview';
type SortableIdleReason = 'drop' | 'cancel' | 'destroyed' | 'item-detached' | 'zone-detached';

type InlineProperty = {
	value: string;
	priority: string;
};

type ActivationStyle = 'item' | 'handle';

export type SortableOptions<Id extends SortableId> = {
	order: OrderController<Id>;
	orientation?: SortableOrientation | (() => SortableOrientation);
	/** Uses two-dimensional collision and slot projection for wrapped rows such as CSS Grid. */
	layout?: SortableLayout | (() => SortableLayout);
	activationDistance?: number | (() => number);
	disabled?: boolean | (() => boolean);
	canDrag?: (id: Id) => boolean;
	preventFocusOnPointerDown?: boolean | (() => boolean);
	pointerTypes?: readonly string[] | (() => readonly string[] | undefined);
	/** Edge-scrolls an overflowing zone during pointer drag. */
	autoScroll?: boolean | SortableAutoScrollOptions | (() => boolean | SortableAutoScrollOptions);
	label?: (id: Id) => string;
	/** Applies the bundled lift/displacement presentation. State hooks remain available with `none`. */
	visual?: SortableVisual | (() => SortableVisual);
	onPreview?: (intent: ReorderIntent<Id>) => void;
	onVisualChange?: (change: SortableVisualChange<Id>) => void;
	onError?: (error: unknown, intent: ReorderIntent<Id>) => void;
};

export type SortableItemOptions = {
	/** Makes the item itself a pointer drag source when no handle exists. @default true */
	pointer?: boolean;
	/** Adds generic pickup/drop keyboard handling. @default true */
	keyboard?: boolean;
};

export type SortableHandleOptions = {
	/** Makes the handle a pointer drag source. @default true */
	pointer?: boolean;
	/** Adds generic pickup/drop keyboard handling. @default true */
	keyboard?: boolean;
};

export type SortableController<Id extends SortableId> = {
	readonly disabled: boolean;
	zone: Attachment<HTMLElement>;
	/** Registers item geometry and acts as the drag surface when no handle is attached. */
	item(id: Id, options?: SortableItemOptions): Attachment<HTMLElement>;
	/** Optionally transfers pointer and keyboard drag activation from the item to this element. */
	handle(id: Id, options?: SortableHandleOptions): Attachment<HTMLElement>;
	move(id: Id, offset: number): Promise<void>;
	cancel(): void;
	destroy(): void;
};

export function createOrderController<Id extends SortableId>(
	options: OrderControllerOptions<Id>
): OrderController<Id> {
	let pending = $state(false);
	let error = $state.raw<unknown>(undefined);

	function intent(activeId: Id, requestedIndex: number): ReorderIntent<Id> {
		const ids = options.items();
		const fromIndex = ids.indexOf(activeId);

		if (fromIndex < 0) throw new Error(`Cannot reorder unknown item "${String(activeId)}".`);

		const toIndex = Math.min(Math.max(0, requestedIndex), Math.max(0, ids.length - 1));
		const withoutActive = ids.filter((id) => id !== activeId);
		const beforeId = withoutActive[toIndex];
		const afterId = withoutActive[toIndex - 1];

		return { activeId, fromIndex, toIndex, beforeId, afterId };
	}

	return {
		get ids() {
			return options.items();
		},
		get pending() {
			return pending;
		},
		get error() {
			return error;
		},
		intent,
		async move(activeId, toIndex) {
			if (pending) throw new Error('Cannot reorder while another reorder mutation is pending.');

			const next = intent(activeId, toIndex);

			if (next.fromIndex === next.toIndex) return;

			pending = true;
			error = undefined;

			try {
				await options.move(next);
			} catch (moveError) {
				error = moveError;
				throw moveError;
			} finally {
				pending = false;
			}
		}
	};
}

/**
 * Creates DOM-geometry-based pointer and keyboard sorting. Do not combine it directly with a
 * virtual `DataList` or `DataGrid`: offscreen items are unmounted, and overscan cannot supply
 * complete geometry or make pointer reorder correct.
 */
export function createSortable<Id extends SortableId>(
	options: SortableOptions<Id>
): SortableController<Id> {
	const orientation = () =>
		typeof options.orientation === 'function'
			? options.orientation()
			: (options.orientation ?? 'vertical');
	const nodes = new SvelteMap<Id, HTMLElement>();
	const draggables = new SvelteMap<Id, DraggableController>();
	const handleNodes = new SvelteMap<Id, SvelteSet<HTMLElement>>();
	const handleOptionsByElement = new SvelteMap<HTMLElement, SortableHandleOptions>();
	const itemOptionsById = new SvelteMap<Id, SortableItemOptions>();
	const handleCleanups = new SvelteMap<HTMLElement, () => void>();
	const itemKeyboardCleanups = new SvelteMap<Id, () => void>();
	const itemActivationStyleCleanups = new SvelteMap<Id, () => void>();
	let zone: HTMLElement | undefined;
	let liveRegion: HTMLElement | undefined;
	let activeId: Id | undefined;
	let previewIndex: number | undefined;
	let keyboardPicked = false;
	let input: SortableInput | undefined;
	let movement: Point = { x: 0, y: 0 };
	let rects = new SvelteMap<Id, DOMRectReadOnly>();
	let offsets = new SvelteMap<Id, Point>();
	let originalProperties = new SvelteMap<HTMLElement, SvelteMap<string, InlineProperty>>();
	let visualState: SortableVisualState<Id> | undefined;
	let pointer: Point | undefined;
	let autoScrollFrame: number | undefined;
	let scrollCompensation: Point = { x: 0, y: 0 };
	let scrollBounds: Point = { x: 0, y: 0 };

	const disabled = () =>
		options.order.pending ||
		(typeof options.disabled === 'function' ? options.disabled() : Boolean(options.disabled));
	const dragDisabled = (id: Id) => disabled() || options.canDrag?.(id) === false;
	const layout = () =>
		typeof options.layout === 'function' ? options.layout() : (options.layout ?? 'linear');
	const label = (id: Id) => options.label?.(id) ?? String(id);
	const visual = () =>
		(typeof options.visual === 'function' ? options.visual() : options.visual) ?? 'default';

	function announce(message: string): void {
		if (!liveRegion) return;

		liveRegion.textContent = '';
		queueMicrotask(() => {
			if (liveRegion) liveRegion.textContent = message;
		});
	}

	function applyActivationStyle(element: HTMLElement, type: ActivationStyle): () => void {
		const cursor = element.style.getPropertyValue('cursor');
		const cursorPriority = element.style.getPropertyPriority('cursor');
		const touchAction = element.style.getPropertyValue('touch-action');
		const touchActionPriority = element.style.getPropertyPriority('touch-action');
		const cursorVariable =
			type === 'handle' ? '--ui-sortable-handle-cursor' : '--ui-sortable-item-cursor';

		element.style.setProperty(
			'cursor',
			`var(--ui-sortable-active-source-cursor, var(${cursorVariable}, grab))`
		);
		element.style.setProperty('touch-action', 'var(--ui-sortable-touch-action, none)');

		return () => {
			if (cursor) element.style.setProperty('cursor', cursor, cursorPriority);
			else element.style.removeProperty('cursor');
			if (touchAction) element.style.setProperty('touch-action', touchAction, touchActionPriority);
			else element.style.removeProperty('touch-action');
		};
	}

	function linearIndexAt(id: Id, x: number, y: number): number {
		const ids = options.order.ids.filter((candidate) => candidate !== id);
		const currentOrientation = orientation();
		const rtl =
			currentOrientation === 'horizontal' && zone
				? getComputedStyle(zone).direction === 'rtl'
				: false;
		const coordinate = currentOrientation === 'vertical' ? y : x;

		for (let index = 0; index < ids.length; index += 1) {
			const node = nodes.get(ids[index]);

			if (!node) continue;

			const rect = rects.get(ids[index]) ?? node.getBoundingClientRect();
			const midpoint =
				currentOrientation === 'vertical' ? rect.top + rect.height / 2 : rect.left + rect.width / 2;

			if (rtl ? coordinate > midpoint : coordinate < midpoint) return index;
		}

		return ids.length;
	}

	function distanceToVerticalEdge(point: Point, x: number, top: number, bottom: number): number {
		const dx = point.x - x;
		const closestY = Math.min(Math.max(point.y, top), bottom);
		const dy = point.y - closestY;

		return dx * dx + dy * dy;
	}

	function wrappedIndexAt(id: Id): number {
		const ids = options.order.ids.filter((candidate) => candidate !== id);
		const activeRect = rects.get(id);

		if (!activeRect || ids.length === 0) return 0;

		const point = {
			x: activeRect.left + activeRect.width / 2 + movement.x,
			y: activeRect.top + activeRect.height / 2 + movement.y
		};
		const candidates = ids.flatMap((candidateId, index) => {
			const rect = rects.get(candidateId);

			if (!rect) return [];

			return [
				{
					index,
					distance: distanceToVerticalEdge(point, rect.left, rect.top, rect.bottom)
				},
				{
					index: index + 1,
					distance: distanceToVerticalEdge(point, rect.right, rect.top, rect.bottom)
				}
			];
		});

		return candidates.reduce(
			(closest, candidate) => (candidate.distance < closest.distance ? candidate : closest),
			{ index: 0, distance: Number.POSITIVE_INFINITY }
		).index;
	}

	function indexAt(id: Id, x: number, y: number): number {
		return layout() === 'wrapped' ? wrappedIndexAt(id) : linearIndexAt(id, x, y);
	}

	function captureRects(): void {
		originalProperties = new SvelteMap();
		measureRects();

		for (const id of options.order.ids) {
			const node = nodes.get(id);

			if (!node) continue;
			originalProperties.set(
				node,
				new SvelteMap(
					['--ui-sortable-x', '--ui-sortable-y'].map((property) => [
						property,
						{
							value: node.style.getPropertyValue(property),
							priority: node.style.getPropertyPriority(property)
						}
					])
				)
			);
		}
	}

	function measureRects(): void {
		rects = new SvelteMap();

		for (const id of options.order.ids) {
			const node = nodes.get(id);

			if (node) rects.set(id, node.getBoundingClientRect());
		}
	}

	function shiftRects(delta: Point): void {
		for (const [id, rect] of rects) {
			rects.set(id, new DOMRect(rect.x - delta.x, rect.y - delta.y, rect.width, rect.height));
		}
	}

	function autoScrollOptions(): Required<SortableAutoScrollOptions> | undefined {
		const value =
			typeof options.autoScroll === 'function' ? options.autoScroll() : options.autoScroll;

		if (!value) return undefined;
		const configured = typeof value === 'object' ? value : {};

		return {
			edge: Math.max(1, configured.edge ?? 32),
			maxSpeed: Math.max(1, configured.maxSpeed ?? 18)
		};
	}

	function scrollSpeed(
		position: number,
		start: number,
		end: number,
		options: Required<SortableAutoScrollOptions>
	): number {
		if (position < start + options.edge) {
			return -options.maxSpeed * Math.min(1, (start + options.edge - position) / options.edge);
		}
		if (position > end - options.edge) {
			return options.maxSpeed * Math.min(1, (position - (end - options.edge)) / options.edge);
		}

		return 0;
	}

	function runAutoScroll(): void {
		autoScrollFrame = undefined;
		const configured = autoScrollOptions();

		if (!configured || !zone || !pointer || activeId === undefined) return;

		const rect = zone.getBoundingClientRect();
		const speed =
			orientation() === 'vertical'
				? scrollSpeed(pointer.y, rect.top, rect.bottom, configured)
				: scrollSpeed(pointer.x, rect.left, rect.right, configured);
		let scrolled = false;

		if (speed !== 0) {
			const before = orientation() === 'vertical' ? zone.scrollTop : zone.scrollLeft;
			const maximum = orientation() === 'horizontal' ? scrollBounds.x : scrollBounds.y;
			const requested = Math.min(Math.max(0, before + speed), maximum);

			zone.scrollTo(
				orientation() === 'horizontal' ? requested : zone.scrollLeft,
				orientation() === 'vertical' ? requested : zone.scrollTop
			);

			const after = orientation() === 'vertical' ? zone.scrollTop : zone.scrollLeft;

			if (after !== before) {
				scrolled = true;
				const delta =
					orientation() === 'horizontal'
						? { x: after - before, y: 0 }
						: { x: 0, y: after - before };

				scrollCompensation = {
					x: scrollCompensation.x + delta.x,
					y: scrollCompensation.y + delta.y
				};
				movement = {
					x: movement.x + delta.x,
					y: movement.y + delta.y
				};
				shiftRects(delta);
				preview(activeId, indexAt(activeId, pointer.x, pointer.y), 'move');
			}
		}

		if (scrolled) autoScrollFrame = requestAnimationFrame(runAutoScroll);
	}

	function scheduleAutoScroll(): void {
		if (autoScrollFrame === undefined && autoScrollOptions()) {
			autoScrollFrame = requestAnimationFrame(runAutoScroll);
		}
	}

	function stopAutoScroll(): void {
		if (autoScrollFrame !== undefined) cancelAnimationFrame(autoScrollFrame);
		autoScrollFrame = undefined;
		pointer = undefined;
		scrollCompensation = { x: 0, y: 0 };
		scrollBounds = { x: 0, y: 0 };
	}

	function calculateOffsets(intent: ReorderIntent<Id>): SvelteMap<Id, Point> {
		const next = new SvelteMap<Id, Point>();
		const ids = options.order.ids;
		const projected = ids.filter((id) => id !== intent.activeId);
		projected.splice(intent.toIndex, 0, intent.activeId);

		for (const id of ids) {
			let value: Point = { x: 0, y: 0 };

			if (id === intent.activeId) {
				value = movement;
			} else {
				const fromIndex = ids.indexOf(id);
				const toIndex = projected.indexOf(id);
				const current = rects.get(id);
				const target = rects.get(ids[toIndex]);

				if (fromIndex !== toIndex && current && target) {
					value = {
						x: target.left - current.left,
						y: target.top - current.top
					};
				}
			}

			next.set(id, value);
		}

		return next;
	}

	function projectVisual(intent: ReorderIntent<Id>, reason: SortableActiveReason): void {
		if (activeId === undefined || !input) return;

		const activeElement = nodes.get(activeId);
		const activeRect = rects.get(activeId);

		if (!activeElement || !activeRect) return;

		offsets = calculateOffsets(intent);

		for (const [id, node] of nodes) {
			const offset = offsets.get(id) ?? { x: 0, y: 0 };

			node.style.setProperty('--ui-sortable-x', `${offset.x}px`);
			node.style.setProperty('--ui-sortable-y', `${offset.y}px`);
			node.toggleAttribute('data-ui-sortable-dragging', id === activeId);
			node.toggleAttribute(
				'data-ui-sortable-displaced',
				id !== activeId && (offset.x !== 0 || offset.y !== 0)
			);
			node.removeAttribute('data-ui-sortable-target');
			node.removeAttribute('data-ui-sortable-placement');
		}

		const before = intent.beforeId === undefined ? undefined : nodes.get(intent.beforeId);
		const after = intent.afterId === undefined ? undefined : nodes.get(intent.afterId);
		const target = before ?? after;

		if (target) {
			target.setAttribute('data-ui-sortable-target', '');
			target.setAttribute('data-ui-sortable-placement', before ? 'before' : 'after');
		}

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

	function preview(id: Id, index: number, reason: SortableActiveReason = 'preview'): void {
		activeId = id;
		previewIndex = Math.min(Math.max(0, index), Math.max(0, options.order.ids.length - 1));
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

	function clearVisual(reason: SortableIdleReason = 'cancel'): void {
		const previous = visualState;
		stopAutoScroll();

		for (const node of nodes.values()) {
			const properties = originalProperties.get(node);

			for (const property of ['--ui-sortable-x', '--ui-sortable-y']) {
				const original = properties?.get(property);

				if (original?.value) {
					node.style.setProperty(property, original.value, original.priority);
				} else {
					node.style.removeProperty(property);
				}
			}
			node.removeAttribute('data-ui-sortable-dragging');
			node.removeAttribute('data-ui-sortable-displaced');
			node.removeAttribute('data-ui-sortable-target');
			node.removeAttribute('data-ui-sortable-placement');
		}
		zone?.removeAttribute('data-ui-sortable-active');
		zone?.removeAttribute('data-ui-sortable-input');

		visualState = undefined;
		rects = new SvelteMap();
		offsets = new SvelteMap();
		originalProperties = new SvelteMap();
		movement = { x: 0, y: 0 };
		input = undefined;

		if (previous) options.onVisualChange?.({ phase: 'idle', reason, previous });
	}

	function cancel(reason: SortableIdleReason = 'cancel'): void {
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
			announce(`${label(id)} moved to position ${index + 1} of ${options.order.ids.length}.`);
		} catch (error) {
			announce(`${label(id)} could not be moved.`);
			options.onError?.(error, intent);
		}
	}

	function draggable(id: Id): DraggableController {
		let controller = draggables.get(id);

		if (controller) return controller;

		controller = createDraggable({
			data: id,
			activation: () =>
				distance(
					typeof options.activationDistance === 'function'
						? options.activationDistance()
						: (options.activationDistance ?? 5)
				),
			disabled: () => dragDisabled(id),
			pointerTypes: options.pointerTypes,
			preventFocusOnPointerDown: options.preventFocusOnPointerDown,
			surface: () => zone,
			onStart: () => {
				input = 'pointer';
				movement = { x: 0, y: 0 };
				scrollCompensation = { x: 0, y: 0 };
				scrollBounds = zone
					? {
							x: Math.max(0, zone.scrollWidth - zone.clientWidth),
							y: Math.max(0, zone.scrollHeight - zone.clientHeight)
						}
					: { x: 0, y: 0 };
				captureRects();
				preview(id, options.order.ids.indexOf(id), 'start');
			},
			onMove: (event: DragEvent<Id>) => {
				movement = {
					x: event.movement.x + scrollCompensation.x,
					y: event.movement.y + scrollCompensation.y
				};
				pointer = event.coordinates.viewport;
				scheduleAutoScroll();
				preview(
					id,
					indexAt(id, event.coordinates.viewport.x, event.coordinates.viewport.y),
					'move'
				);
			},
			onEnd: () => void commit(),
			onCancel: () => cancel()
		});
		draggables.set(id, controller);

		return controller;
	}

	function attachKeyboard(id: Id, element: HTMLElement, handle: boolean): () => void {
		const originalRole = element.getAttribute('role');
		const originalTabIndex = element.getAttribute('tabindex');
		const originalLabel = element.getAttribute('aria-label');

		if (handle && !(element instanceof HTMLButtonElement)) {
			element.setAttribute('role', 'button');
			element.tabIndex = 0;
		} else if (!handle && element.tabIndex < 0) {
			element.tabIndex = 0;
		}
		if (handle) element.setAttribute('aria-label', originalLabel ?? `Move ${label(id)}`);

		const keydown = (event: KeyboardEvent) => {
			if (dragDisabled(id) || event.target !== element) return;

			const previousKey = orientation() === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
			const nextKey = orientation() === 'vertical' ? 'ArrowDown' : 'ArrowRight';

			if ((event.key === ' ' || event.key === 'Enter') && !keyboardPicked) {
				event.preventDefault();
				keyboardPicked = true;
				input = 'keyboard';
				movement = { x: 0, y: 0 };
				captureRects();
				preview(id, options.order.ids.indexOf(id), 'start');
				announce(
					`${label(id)} picked up. Position ${previewIndex! + 1} of ${options.order.ids.length}.`
				);
				return;
			}
			if ((event.key === ' ' || event.key === 'Enter') && keyboardPicked && activeId === id) {
				event.preventDefault();
				void commit();
				return;
			}
			if (event.key === 'Escape' && keyboardPicked) {
				event.preventDefault();
				cancel();
				announce(`${label(id)} move cancelled.`);
				return;
			}
			if (
				keyboardPicked &&
				activeId === id &&
				(event.key === previousKey || event.key === nextKey)
			) {
				event.preventDefault();
				preview(id, previewIndex! + (event.key === previousKey ? -1 : 1));
				announce(
					`${label(id)} preview position ${previewIndex! + 1} of ${options.order.ids.length}.`
				);
			}
		};

		element.addEventListener('keydown', keydown);

		return () => {
			element.removeEventListener('keydown', keydown);

			if (originalRole === null) element.removeAttribute('role');
			else element.setAttribute('role', originalRole);
			if (originalTabIndex === null) element.removeAttribute('tabindex');
			else element.setAttribute('tabindex', originalTabIndex);
			if (originalLabel === null) element.removeAttribute('aria-label');
			else element.setAttribute('aria-label', originalLabel);
		};
	}

	function attachHandle(id: Id, element: HTMLElement, options: SortableHandleOptions): () => void {
		const pointerCleanup =
			options.pointer === false ? () => {} : (draggable(id).handle(element) ?? (() => {}));
		const keyboardCleanup =
			options.keyboard === false ? () => {} : attachKeyboard(id, element, true);
		const activationStyleCleanup = applyActivationStyle(element, 'handle');

		return () => {
			pointerCleanup();
			keyboardCleanup();
			activationStyleCleanup();
		};
	}

	function restoreItemKeyboard(id: Id): void {
		if ((handleNodes.get(id)?.size ?? 0) > 0 || itemKeyboardCleanups.has(id)) return;

		const item = nodes.get(id);

		if (item) itemKeyboardCleanups.set(id, attachKeyboard(id, item, false));
	}

	function restoreItemActivationStyle(id: Id): void {
		if ((handleNodes.get(id)?.size ?? 0) > 0 || itemActivationStyleCleanups.has(id)) return;

		const item = nodes.get(id);

		if (item) itemActivationStyleCleanups.set(id, applyActivationStyle(item, 'item'));
	}

	return {
		get disabled() {
			return disabled();
		},
		zone: (element) => {
			zone = element;
			element.setAttribute('data-ui-sortable-zone', '');
			element.setAttribute('data-ui-sortable-visual', visual());
			liveRegion = element.ownerDocument.createElement('span');
			liveRegion.setAttribute('aria-live', 'polite');
			liveRegion.setAttribute('aria-atomic', 'true');
			liveRegion.setAttribute('data-ui-sortable-live', '');
			Object.assign(liveRegion.style, {
				position: 'absolute',
				width: '1px',
				height: '1px',
				padding: '0',
				margin: '-1px',
				overflow: 'hidden',
				clip: 'rect(0, 0, 0, 0)',
				whiteSpace: 'nowrap',
				border: '0'
			});
			element.parentElement?.insertBefore(liveRegion, element.nextSibling);

			return () => {
				cancel('zone-detached');
				liveRegion?.remove();
				liveRegion = undefined;
				element.removeAttribute('data-ui-sortable-zone');
				element.removeAttribute('data-ui-sortable-visual');

				if (zone === element) zone = undefined;
			};
		},
		item:
			(id, itemOptions = {}) =>
			(element) =>
				untrack(() => {
					if (nodes.has(id)) {
						throw new Error(`Sortable item "${String(id)}" is already registered.`);
					}

					nodes.set(id, element);
					itemOptionsById.set(id, itemOptions);
					element.setAttribute('data-ui-sortable-item', '');
					element.setAttribute('data-sortable-id', String(id));
					const targetAttachment =
						itemOptions.pointer === false ? draggable(id).targetOnly : draggable(id).target;
					const targetCleanup = targetAttachment(element) ?? (() => {});
					const registeredHandles = handleNodes.get(id);

					if (registeredHandles?.size) {
						element.setAttribute('data-ui-sortable-has-handle', '');

						for (const handle of registeredHandles) {
							handleCleanups.set(
								handle,
								attachHandle(id, handle, handleOptionsByElement.get(handle) ?? {})
							);
						}
					} else {
						if (itemOptions.keyboard !== false) restoreItemKeyboard(id);
						if (itemOptions.pointer !== false) restoreItemActivationStyle(id);
					}

					return () => {
						targetCleanup();
						itemKeyboardCleanups.get(id)?.();
						itemKeyboardCleanups.delete(id);
						itemActivationStyleCleanups.get(id)?.();
						itemActivationStyleCleanups.delete(id);
						nodes.delete(id);
						itemOptionsById.delete(id);
						element.removeAttribute('data-ui-sortable-item');
						element.removeAttribute('data-sortable-id');
						element.removeAttribute('data-ui-sortable-has-handle');

						if (activeId === id) cancel('item-detached');
					};
				}),
		handle:
			(id, handleOptions = {}) =>
			(element) =>
				untrack(() => {
					let registered = handleNodes.get(id);

					if (!registered) {
						registered = new SvelteSet();
						handleNodes.set(id, registered);
					}

					registered.add(element);
					handleOptionsByElement.set(element, handleOptions);
					element.setAttribute('data-ui-sortable-handle', '');
					nodes.get(id)?.setAttribute('data-ui-sortable-has-handle', '');
					itemKeyboardCleanups.get(id)?.();
					itemKeyboardCleanups.delete(id);
					itemActivationStyleCleanups.get(id)?.();
					itemActivationStyleCleanups.delete(id);

					if (nodes.has(id)) {
						handleCleanups.set(element, attachHandle(id, element, handleOptions));
					}

					return () => {
						handleCleanups.get(element)?.();
						handleCleanups.delete(element);
						handleOptionsByElement.delete(element);
						registered?.delete(element);
						element.removeAttribute('data-ui-sortable-handle');

						if (registered?.size === 0) {
							handleNodes.delete(id);
							nodes.get(id)?.removeAttribute('data-ui-sortable-has-handle');
							const options = itemOptionsById.get(id) ?? {};

							if (options.keyboard !== false) restoreItemKeyboard(id);
							if (options.pointer !== false) restoreItemActivationStyle(id);
						}
					};
				}),
		async move(id, offset) {
			const index = options.order.ids.indexOf(id);

			await options.order.move(id, index + offset);
		},
		cancel,
		destroy() {
			cancel('destroyed');

			for (const cleanup of handleCleanups.values()) cleanup();
			for (const cleanup of itemKeyboardCleanups.values()) cleanup();
			for (const cleanup of itemActivationStyleCleanups.values()) cleanup();
			for (const draggable of draggables.values()) draggable.destroy();
			handleCleanups.clear();
			itemKeyboardCleanups.clear();
			itemActivationStyleCleanups.clear();
			draggables.clear();
			nodes.clear();
			handleNodes.clear();
			handleOptionsByElement.clear();
			itemOptionsById.clear();
			liveRegion?.remove();
			liveRegion = undefined;
			zone = undefined;
		}
	};
}
