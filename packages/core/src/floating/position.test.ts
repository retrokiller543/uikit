import { expect, test } from 'vitest';
import { computeFloatingPosition } from './position.js';

const viewport = new DOMRect(0, 0, 320, 240);
const layer = new DOMRect(0, 0, 100, 40);

test('uses the preferred placement when it fits', () => {
	const anchor = new DOMRect(130, 100, 60, 32);
	const position = computeFloatingPosition(anchor, layer, 'top', 8, 8, viewport);

	expect(position).toMatchObject({ placement: 'top', x: 110, y: 52 });
});

test('flips to the opposite side before perpendicular placements', () => {
	const anchor = new DOMRect(130, 4, 60, 32);
	const position = computeFloatingPosition(anchor, layer, 'top', 8, 8, viewport);

	expect(position).toMatchObject({ placement: 'bottom', x: 110, y: 44 });
});

test('shifts the layer inside the viewport while keeping its placement', () => {
	const anchor = new DOMRect(4, 100, 24, 32);
	const position = computeFloatingPosition(anchor, layer, 'top', 8, 8, viewport);

	expect(position.placement).toBe('top');
	expect(position.x).toBe(8);
	expect(position.arrowX).toBe(8);
});

test('positions diagonal placements outside both anchor axes', () => {
	const anchor = new DOMRect(130, 100, 60, 32);
	const topLeft = computeFloatingPosition(anchor, layer, 'top-left', 8, 8, viewport);
	const topRight = computeFloatingPosition(anchor, layer, 'top-right', 8, 8, viewport);
	const bottomLeft = computeFloatingPosition(anchor, layer, 'bottom-left', 8, 8, viewport);
	const bottomRight = computeFloatingPosition(anchor, layer, 'bottom-right', 8, 8, viewport);

	expect(topLeft).toMatchObject({ placement: 'top-left', x: 22, y: 52 });
	expect(topRight).toMatchObject({ placement: 'top-right', x: 198, y: 52 });
	expect(bottomLeft).toMatchObject({ placement: 'bottom-left', x: 22, y: 140 });
	expect(bottomRight).toMatchObject({ placement: 'bottom-right', x: 198, y: 140 });
});

test('flips a diagonal vertically before changing its horizontal direction', () => {
	const anchor = new DOMRect(130, 4, 60, 32);
	const position = computeFloatingPosition(anchor, layer, 'top-left', 8, 8, viewport);

	expect(position).toMatchObject({ placement: 'bottom-left', x: 22, y: 44 });
});

test('flips a diagonal horizontally when it reaches a viewport edge', () => {
	const anchor = new DOMRect(4, 100, 24, 32);
	const position = computeFloatingPosition(anchor, layer, 'top-left', 8, 8, viewport);

	expect(position).toMatchObject({ placement: 'top-right', x: 36, y: 52 });
});
