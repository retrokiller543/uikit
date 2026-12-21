// Real input for the tests of gestures, which synthetic events cannot show: they neither capture the
// pointer nor select text nor end in a click. Excluded from the package.
import type { Point } from '@tosic/uikit-core/attachments';
import { cdp } from 'vitest/browser';

/** The browser's own input devices; a Chromium protocol that Vitest leaves untyped. */
type InputSession = { send(method: string, params: Record<string, unknown>): Promise<unknown> };

/** Turns a point in the test's frame into one in the page around it. */
function inPage({ x, y }: Point): Point {
	const frame = window.frameElement;
	const box = frame?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth };
	const scale = box.width / innerWidth;

	return { x: box.left + x * scale, y: box.top + y * scale };
}

/** Sends one event of the browser's mouse or pen; `'Dragged'` moves it with the button down. */
export async function mouse(
	type: 'Pressed' | 'Moved' | 'Dragged' | 'Released',
	at: Point,
	pointerType: 'mouse' | 'pen' = 'mouse'
): Promise<void> {
	await (cdp() as unknown as InputSession).send('Input.dispatchMouseEvent', {
		pointerType,
		type: type === 'Dragged' ? 'mouseMoved' : `mouse${type}`,
		...inPage(at),
		button: type === 'Moved' ? 'none' : 'left',
		buttons: type === 'Pressed' || type === 'Dragged' ? 1 : 0,
		clickCount: type === 'Pressed' || type === 'Released' ? 1 : 0
	});
}

/** Sends one event of a finger on the browser's touch screen. */
export async function touch(type: 'Start' | 'Move' | 'End', at: Point): Promise<void> {
	await (cdp() as unknown as InputSession).send('Input.dispatchTouchEvent', {
		type: `touch${type}`,
		touchPoints: type === 'End' ? [] : [inPage(at)]
	});
}

/** Presses the mouse or pen and drags it there in small steps, without letting go. */
export async function mouseDrag(
	from: Point,
	to: Point,
	pointerType?: 'mouse' | 'pen'
): Promise<void> {
	await mouse('Moved', from, pointerType);
	await mouse('Pressed', from, pointerType);

	for (let step = 1; step <= 8; step++)
		await mouse(
			'Dragged',
			{
				x: from.x + ((to.x - from.x) * step) / 8,
				y: from.y + ((to.y - from.y) * step) / 8
			},
			pointerType
		);
}

/** Drags the mouse or pen from one point to another and lets go there. */
export async function mouseSwipe(
	from: Point,
	to: Point,
	pointerType?: 'mouse' | 'pen'
): Promise<void> {
	await mouseDrag(from, to, pointerType);
	await mouse('Released', to, pointerType);
}

/** Presses and releases the mouse there. */
export async function mouseClick(at: Point): Promise<void> {
	await mouseSwipe(at, at);
}
