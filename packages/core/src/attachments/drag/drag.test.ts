import { expect, test, vi } from 'vitest';
import { createDraggable, distance, restrictToAxis, snapToGrid } from './index.js';

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

test('draggable activates after its threshold and composes movement modifiers', () => {
	const moves: { x: number; y: number }[] = [];
	const element = document.createElement('div');
	const drag = createDraggable({
		activation: distance(5),
		modifiers: [restrictToAxis('horizontal'), snapToGrid(10)],
		onMove: (event) => moves.push(event.movement)
	});
	const detach = drag.target(element);

	element.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 0, clientY: 0 })
	);
	element.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 2, clientY: 2 }));
	expect(moves).toEqual([]);

	element.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 17, clientY: 8 }));
	expect(moves).toEqual([{ x: 20, y: 0 }]);

	cleanup(detach);
	drag.destroy();
});

function pointerDrag(element: HTMLElement): void {
	element.dispatchEvent(
		new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 0, clientY: 0 })
	);
	element.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 20, clientY: 0 }));
	element.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 20, clientY: 0 }));
}

test('targetOnly target does not regain pointer drags after its last handle is removed', () => {
	const element = document.createElement('div');
	const handle = document.createElement('div');
	const onStart = vi.fn();
	const drag = createDraggable({ onStart });
	const detachTarget = drag.targetOnly(element);
	const detachHandle = drag.handle(handle);

	cleanup(detachHandle);
	pointerDrag(element);

	expect(onStart).not.toHaveBeenCalled();
	expect(element.hasAttribute('data-ui-dragging')).toBe(false);

	cleanup(detachTarget);
	drag.destroy();
});

test('target regains pointer drags after its last handle is removed', () => {
	const element = document.createElement('div');
	const handle = document.createElement('div');
	const onStart = vi.fn();
	const drag = createDraggable({ onStart });
	const detachTarget = drag.target(element);
	const detachHandle = drag.handle(handle);

	pointerDrag(element);
	expect(onStart).not.toHaveBeenCalled();

	cleanup(detachHandle);
	pointerDrag(element);
	expect(onStart).toHaveBeenCalledTimes(1);

	cleanup(detachTarget);
	drag.destroy();
});

test('target gets touch-action none and its previous inline value back on cleanup', () => {
	const element = document.createElement('div');
	element.style.touchAction = 'pan-y';
	const drag = createDraggable({});
	const detach = drag.target(element);

	expect(element.style.touchAction).toBe('none');

	cleanup(detach);
	expect(element.style.touchAction).toBe('pan-y');
	drag.destroy();
});

test('handle has touch-action none while the target does not', () => {
	const element = document.createElement('div');
	const handle = document.createElement('div');
	const drag = createDraggable({});
	const detachTarget = drag.target(element);
	const detachHandle = drag.handle(handle);

	expect(handle.style.touchAction).toBe('none');
	expect(element.style.touchAction).toBe('');

	cleanup(detachHandle);
	expect(handle.style.touchAction).toBe('');
	cleanup(detachTarget);
	drag.destroy();
});

test('removing the last handle moves touch-action back to a target but not a targetOnly target', () => {
	const element = document.createElement('div');
	const only = document.createElement('div');
	const handle = document.createElement('div');
	const drag = createDraggable({});
	const detachTarget = drag.target(element);
	const detachHandle = drag.handle(handle);

	cleanup(detachHandle);
	expect(element.style.touchAction).toBe('none');
	cleanup(detachTarget);
	expect(element.style.touchAction).toBe('');

	const detachOnly = drag.targetOnly(only);
	const detachHandle2 = drag.handle(handle);
	cleanup(detachHandle2);
	expect(only.style.touchAction).toBe('');

	cleanup(detachOnly);
	drag.destroy();
});

test('a source whose pointer types exclude touch keeps its touch-action', () => {
	const element = document.createElement('div');
	const handle = document.createElement('div');
	const pen = document.createElement('div');
	element.style.touchAction = 'pan-y';
	const fixed = createDraggable({ pointerTypes: ['mouse', 'pen'] });
	const detachTarget = fixed.target(element);
	const bySource = createDraggable({
		pointerTypes: (source) => (source === pen ? ['pen'] : undefined)
	});
	const detachHandle = bySource.handle(handle);
	const detachPen = bySource.handle(pen);

	expect(element.style.touchAction).toBe('pan-y');
	expect(handle.style.touchAction).toBe('none');
	expect(pen.style.touchAction).toBe('');

	cleanup(detachTarget);
	cleanup(detachHandle);
	cleanup(detachPen);
	expect(element.style.touchAction).toBe('pan-y');
	fixed.destroy();
	bySource.destroy();
});
