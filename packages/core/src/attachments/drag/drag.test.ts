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
