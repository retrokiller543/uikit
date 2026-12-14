import type { Attachment } from '../../attachment.js';
import type {
	DragCoordinates,
	DragEvent,
	DragSession,
	DraggableController,
	DraggableOptions,
	Point,
	PointerType
} from './types.js';

function point(event: PointerEvent): Point {
	return { x: event.clientX, y: event.clientY };
}

const interactiveSelector = [
	'a[href]',
	'button',
	'input',
	'select',
	'textarea',
	'summary',
	'audio[controls]',
	'video[controls]',
	'[contenteditable]:not([contenteditable="false"])',
	'[role="button"]',
	'[role="link"]',
	'[role="checkbox"]',
	'[role="radio"]',
	'[role="switch"]',
	'[role="slider"]'
].join(',');

function startsFromInteractiveDescendant(event: PointerEvent, source: HTMLElement): boolean {
	for (const target of event.composedPath()) {
		if (target === source) return false;
		if (target instanceof Element && target.matches(interactiveSelector)) return true;
	}

	return false;
}

/**
 * Creates a pointer-driven drag controller. Attach `controller.target` to the element to move and
 * optionally `controller.handle` to the element(s) that start the drag, then apply
 * `event.movement` to the target in `onMove`. The controller only reports movement and sets
 * state attributes (`data-ui-draggable`, `data-ui-dragging`, `data-ui-drag-handle`,
 * `data-ui-drag-source-active`); it never moves anything itself.
 *
 * Only the primary button starts a drag. The pointer is captured for the drag, and the click
 * following a completed drag is suppressed. Call `destroy()` when finished.
 *
 * @example
 * const drag = createDraggable({ onMove: (e) => (offset = e.movement) });
 * // <div {@attach drag.target} style:translate="{offset.x}px {offset.y}px">...</div>
 */
export function createDraggable<Data = unknown>(
	options: DraggableOptions<Data> = {}
): DraggableController {
	let target: HTMLElement | undefined;
	let targetPointer = false;
	let activeSource: HTMLElement | undefined;
	let pendingEvent: PointerEvent | undefined;
	let session: DragSession<Data> | undefined;
	let targetRect: DOMRect | undefined;
	let surfaceRect: DOMRect | undefined;
	let lastEvent: PointerEvent | undefined;
	let destroyed = false;
	const handles = new Set<HTMLElement>();
	const cleanupSources = new Map<HTMLElement, () => void>();

	const disabled = () =>
		typeof options.disabled === 'function' ? options.disabled() : Boolean(options.disabled);
	const data = () =>
		(typeof options.data === 'function' ? (options.data as () => Data)() : options.data) as Data;

	function allows(source: HTMLElement, pointerType: string): boolean {
		const types: readonly PointerType[] | undefined =
			typeof options.pointerTypes === 'function'
				? options.pointerTypes(source)
				: options.pointerTypes;

		return (types as readonly string[] | undefined)?.includes(pointerType) ?? true;
	}

	function coordinates(event: PointerEvent): DragCoordinates {
		const surface = options.surface?.();
		const rect = surface?.getBoundingClientRect();

		return {
			viewport: point(event),
			page: { x: event.pageX, y: event.pageY },
			local: rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : undefined
		};
	}

	function dragEvent(event: PointerEvent): DragEvent<Data> {
		if (!session || !target || !activeSource || !targetRect) {
			throw new Error('Cannot create a drag event without an active drag session.');
		}

		const rawMovement = session.totalDelta;
		const movement = (options.modifiers ?? []).reduce(
			(proposed, modifier) =>
				modifier({ session: session!, proposed, targetRect: targetRect!, surfaceRect }),
			rawMovement
		);

		return {
			data: session.data,
			session,
			coordinates: coordinates(event),
			rawMovement,
			movement,
			source: activeSource,
			target,
			originalEvent: event
		};
	}

	function begin(event: PointerEvent): void {
		if (!target || !activeSource) return;

		const origin = point(event);
		const currentData = data();

		session = {
			pointerId: event.pointerId,
			data: currentData,
			origin,
			previous: origin,
			current: origin,
			delta: { x: 0, y: 0 },
			totalDelta: { x: 0, y: 0 },
			startedAt: performance.now()
		};
		targetRect = target.getBoundingClientRect();
		surfaceRect = (options.surface?.() ?? target.parentElement)?.getBoundingClientRect();
		try {
			activeSource.setPointerCapture?.(event.pointerId);
		} catch {
			// Synthetic events and detached test nodes may not represent an active pointer.
		}

		target.setAttribute('data-ui-dragging', '');
		activeSource.setAttribute('data-ui-drag-source-active', '');
		try {
			options.onStart?.(dragEvent(event));
		} catch (error) {
			reset();
			throw error;
		}
	}

	function move(event: PointerEvent): void {
		if (!pendingEvent || event.pointerId !== pendingEvent.pointerId) return;

		if (!session) {
			const dx = event.clientX - pendingEvent.clientX;
			const dy = event.clientY - pendingEvent.clientY;
			const activation =
				typeof options.activation === 'function' ? options.activation() : options.activation;
			const threshold = activation?.distance ?? 5;

			if (Math.hypot(dx, dy) < threshold) return;

			begin(pendingEvent);
		}

		if (!session) return;
		lastEvent = event;

		const previous = session.current;
		const current = point(event);

		session.previous = previous;
		session.current = current;
		session.delta = { x: current.x - previous.x, y: current.y - previous.y };
		session.totalDelta = { x: current.x - session.origin.x, y: current.y - session.origin.y };
		event.preventDefault();
		try {
			options.onMove?.(dragEvent(event));
		} catch (error) {
			reset();
			throw error;
		}
	}

	function finish(event: PointerEvent, cancelled: boolean): void {
		if (!pendingEvent || event.pointerId !== pendingEvent.pointerId) return;
		const completedDrag = Boolean(session) && !cancelled;
		const source = activeSource;

		try {
			if (session) {
				const callback = cancelled ? options.onCancel : options.onEnd;

				callback?.(dragEvent(event));
			}
		} finally {
			reset();
		}

		if (completedDrag && source) suppressNextClick(source);
	}

	function suppressNextClick(source: HTMLElement): void {
		const suppress = (event: MouseEvent) => {
			event.preventDefault();
			event.stopImmediatePropagation();
			clearTimeout(timeout);
		};
		const timeout = setTimeout(() => source.removeEventListener('click', suppress, true), 0);

		source.addEventListener('click', suppress, { capture: true, once: true });
	}

	function reset(): void {
		if (activeSource && pendingEvent && activeSource.hasPointerCapture?.(pendingEvent.pointerId)) {
			try {
				activeSource.releasePointerCapture(pendingEvent.pointerId);
			} catch {
				// The browser may already have released capture after pointer cancellation.
			}
		}

		target?.removeAttribute('data-ui-dragging');
		activeSource?.removeAttribute('data-ui-drag-source-active');
		pendingEvent = undefined;
		lastEvent = undefined;
		session = undefined;
		targetRect = undefined;
		surfaceRect = undefined;
		activeSource = undefined;
	}

	function attachSource(element: HTMLElement): () => void {
		const down = (event: PointerEvent) => {
			if (
				destroyed ||
				disabled() ||
				event.defaultPrevented ||
				event.button !== 0 ||
				!allows(element, event.pointerType) ||
				pendingEvent ||
				(element === target && startsFromInteractiveDescendant(event, element))
			) {
				return;
			}

			pendingEvent = event;
			lastEvent = event;
			activeSource = element;
			const preventFocus =
				typeof options.preventFocusOnPointerDown === 'function'
					? options.preventFocusOnPointerDown()
					: options.preventFocusOnPointerDown;

			if (preventFocus) event.preventDefault();

			try {
				element.setPointerCapture?.(event.pointerId);
			} catch {
				// Synthetic events may not represent an active pointer.
			}
		};
		const up = (event: PointerEvent) => finish(event, false);
		const cancelPointer = (event: PointerEvent) => finish(event, true);
		const lostCapture = (event: PointerEvent) => finish(event, true);

		const touch = allows(element, 'touch');
		const touchAction = element.style.getPropertyValue('touch-action');
		const touchActionPriority = element.style.getPropertyPriority('touch-action');

		if (touch) element.style.setProperty('touch-action', 'none');

		element.addEventListener('pointerdown', down);
		element.addEventListener('pointermove', move);
		element.addEventListener('pointerup', up);
		element.addEventListener('pointercancel', cancelPointer);
		element.addEventListener('lostpointercapture', lostCapture);

		return () => {
			element.removeEventListener('pointerdown', down);
			element.removeEventListener('pointermove', move);
			element.removeEventListener('pointerup', up);
			element.removeEventListener('pointercancel', cancelPointer);
			element.removeEventListener('lostpointercapture', lostCapture);

			if (touch) element.style.setProperty('touch-action', touchAction, touchActionPriority);

			if (activeSource === element && lastEvent) finish(lastEvent, true);
			else if (activeSource === element) reset();
		};
	}

	function attachTarget(element: HTMLElement, pointer: boolean): () => void {
		target = element;
		targetPointer = pointer;
		element.setAttribute('data-ui-draggable', '');

		if (pointer && handles.size === 0) cleanupSources.set(element, attachSource(element));

		return () => {
			cleanupSources.get(element)?.();
			cleanupSources.delete(element);
			element.removeAttribute('data-ui-draggable');

			if (target === element) {
				target = undefined;
				targetPointer = false;
			}
		};
	}

	const targetAttachment: Attachment<HTMLElement> = (element) => attachTarget(element, true);
	const targetOnlyAttachment: Attachment<HTMLElement> = (element) => attachTarget(element, false);

	const handleAttachment: Attachment<HTMLElement> = (element) => {
		handles.add(element);
		element.setAttribute('data-ui-drag-handle', '');

		if (target && cleanupSources.has(target)) {
			cleanupSources.get(target)?.();
			cleanupSources.delete(target);
		}

		cleanupSources.set(element, attachSource(element));

		return () => {
			cleanupSources.get(element)?.();
			cleanupSources.delete(element);
			handles.delete(element);
			element.removeAttribute('data-ui-drag-handle');

			if (target && targetPointer && handles.size === 0 && !cleanupSources.has(target)) {
				cleanupSources.set(target, attachSource(target));
			}
		};
	};

	return {
		target: targetAttachment,
		targetOnly: targetOnlyAttachment,
		handle: handleAttachment,
		cancel: reset,
		destroy() {
			if (destroyed) return;

			destroyed = true;
			reset();

			for (const cleanup of cleanupSources.values()) cleanup();
			cleanupSources.clear();
			handles.clear();
		}
	};
}
