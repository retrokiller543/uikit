import { afterEach, describe, expect, test } from 'vitest';
import {
	createDraggable,
	restrictToParent,
	snapToGrid,
	snapToGridInParent,
	type DragModifier,
	type Point
} from './index.js';

// The target sits at (40, 40) in a 300 x 200 surface, so it may move -40..183 across and -40..110
// down. On a 24px grid that leaves -24..168 across and -24..96 down. Plain rounding at either edge
// of either axis lands outside (183 -> 192, -40 -> -48, 110 -> 120).
const surfaceRect = new DOMRect(0, 0, 300, 200);
const targetRect = new DOMRect(40, 40, 77, 50);

function run(
	modifiers: DragModifier[],
	proposed: Point,
	surface: DOMRect | null = surfaceRect,
	target = targetRect
) {
	const session = {
		pointerId: 1,
		data: undefined,
		origin: { x: 0, y: 0 },
		previous: { x: 0, y: 0 },
		current: proposed,
		delta: proposed,
		totalDelta: proposed,
		startedAt: 0
	};

	return modifiers.reduce(
		(point, modifier) =>
			modifier({ session, proposed: point, targetRect: target, surfaceRect: surface ?? undefined }),
		proposed
	);
}

const edges: [string, Point, Point][] = [
	['right', { x: 500, y: 5 }, { x: 168, y: 0 }],
	['left', { x: -500, y: 5 }, { x: -24, y: 0 }],
	['bottom', { x: 5, y: 500 }, { x: 0, y: 96 }],
	['top', { x: 5, y: -500 }, { x: 0, y: -24 }],
	['right edge exactly', { x: 183, y: 110 }, { x: 168, y: 96 }],
	['left edge exactly', { x: -40, y: -40 }, { x: -24, y: -24 }]
];

describe('snapToGridInParent', () => {
	const chains: [string, () => DragModifier[]][] = [
		['alone', () => [snapToGridInParent(24)]],
		['after restrictToParent', () => [restrictToParent(), snapToGridInParent(24)]],
		['before restrictToParent', () => [snapToGridInParent(24), restrictToParent()]]
	];

	for (const [chain, modifiers] of chains) {
		for (const [edge, proposed, expected] of edges) {
			test(`${chain}: a drag past the ${edge} stays inside on the grid`, () => {
				expect(run(modifiers(), proposed)).toEqual(expected);
			});
		}
	}

	test('snaps to the nearest grid position away from the edges', () => {
		expect(run([snapToGridInParent(24)], { x: 37, y: 13 })).toEqual({
			x: 48,
			y: 24
		});
	});

	test('honours a separate grid size per axis', () => {
		const modifier = snapToGridInParent({ x: 50, y: 30 });

		expect(run([modifier], { x: 500, y: 500 })).toEqual({ x: 150, y: 90 });
		expect(run([modifier], { x: -500, y: -500 })).toEqual({ x: 0, y: -30 });
	});

	test('clamps like restrictToParent when no grid position fits inside', () => {
		// A target starting right of the surface may only move -320..-97 across; whole grid steps from
		// its start in 500px steps never land there.
		const outside = new DOMRect(320, 40, 77, 50);
		const proposed = { x: 0, y: 0 };

		expect(run([snapToGridInParent(500)], proposed, surfaceRect, outside)).toEqual({
			x: -97,
			y: 0
		});
		expect(run([restrictToParent()], proposed, surfaceRect, outside)).toEqual({ x: -97, y: 0 });
	});

	test('only snaps when no surface rectangle is available', () => {
		expect(run([snapToGridInParent(24)], { x: 500, y: 13 }, null)).toEqual({
			x: 504,
			y: 24
		});
	});
});

describe('each modifier alone', () => {
	test('snapToGrid rounds without regard to the surface', () => {
		expect(run([snapToGrid(24)], { x: 500, y: 13 })).toEqual({ x: 504, y: 24 });
		expect(run([snapToGrid(24)], { x: 183, y: 110 })).toEqual({
			x: 192,
			y: 120
		});
		expect(run([snapToGrid({ x: 10, y: 4 })], { x: 17, y: 9 })).toEqual({ x: 20, y: 8 });
	});

	test('restrictToParent clamps to the surface without snapping', () => {
		expect(run([restrictToParent()], { x: 500, y: -500 })).toEqual({ x: 183, y: -40 });
		expect(run([restrictToParent()], { x: 37, y: 13 })).toEqual({ x: 37, y: 13 });
		expect(run([restrictToParent()], { x: 500, y: 13 }, null)).toEqual({ x: 500, y: 13 });
	});

	test('both grid modifiers reject non-positive sizes', () => {
		expect(() => snapToGrid(0)).toThrow(RangeError);
		expect(() => snapToGridInParent({ x: 24, y: -1 })).toThrow(RangeError);
	});
});

describe('createDraggable with bounded snapping', () => {
	let surface: HTMLElement | undefined;

	afterEach(() => surface?.remove());

	test('keeps a real target inside its parent and on the grid', () => {
		const moves: Point[] = [];

		surface = document.createElement('div');
		surface.style.cssText = 'position: fixed; left: 0; top: 0; width: 300px; height: 200px;';
		const element = document.createElement('div');

		element.style.cssText = 'position: absolute; left: 40px; top: 40px; width: 77px; height: 50px;';
		surface.append(element);
		document.body.append(surface);
		const drag = createDraggable({
			modifiers: [snapToGridInParent(24)],
			onMove: (event) => moves.push(event.movement)
		});
		const detach = drag.target(element);

		element.dispatchEvent(
			new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 50, clientY: 50 })
		);
		element.dispatchEvent(
			new PointerEvent('pointermove', { pointerId: 1, clientX: 900, clientY: 900 })
		);
		element.dispatchEvent(
			new PointerEvent('pointermove', { pointerId: 1, clientX: -900, clientY: -900 })
		);
		expect(moves).toEqual([
			{ x: 168, y: 96 },
			{ x: -24, y: -24 }
		]);

		if (typeof detach === 'function') detach();
		drag.destroy();
	});
});
