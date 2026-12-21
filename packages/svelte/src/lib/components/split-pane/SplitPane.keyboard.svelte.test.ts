import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	panesOf,
	percentages,
	renderSplit,
	separators,
	type HostProps
} from '../../test/split-pane-fixtures.js';

/** Renders and puts focus on the first separator. */
async function focused(props: HostProps) {
	const screen = await renderSplit(props);
	separators()[0].focus();

	return screen;
}

test.each([
	['horizontal', 'ltr', '{ArrowRight}', [55, 45]],
	['horizontal', 'ltr', '{ArrowLeft}', [45, 55]],
	['horizontal', 'rtl', '{ArrowRight}', [45, 55]],
	['horizontal', 'rtl', '{ArrowLeft}', [55, 45]],
	['horizontal', 'ltr', '{ArrowDown}', [50, 50]],
	['vertical', 'ltr', '{ArrowDown}', [55, 45]],
	['vertical', 'rtl', '{ArrowUp}', [45, 55]],
	['vertical', 'ltr', '{ArrowRight}', [50, 50]],
	['horizontal', 'rtl', '{Home}', [20, 80]],
	['vertical', 'ltr', '{End}', [70, 30]]
] as const)('%s %s: %s gives %j', async (orientation, dir, key, expected) => {
	await focused({ panes: panesOf({ min: 20 }, { min: '90px' }), orientation, dir });

	await userEvent.keyboard(key);

	expect(percentages()).toEqual(expected);
});

test('step sets the distance, and the next pane gives way once the first is at its min', async () => {
	await focused({ panes: panesOf({ size: 40 }, { size: 30, min: 25 }, 'c'), step: 10 });

	await userEvent.keyboard('{ArrowRight}');
	expect(percentages()).toEqual([50, 25, 25]);

	await userEvent.keyboard('{ArrowRight}');
	expect(percentages()).toEqual([60, 25, 15]);
});

test.each(['Control', 'Alt', 'Meta'])('leaves keys with %s alone', async (modifier) => {
	await focused({ panes: panesOf('a', 'b') });
	const seen: boolean[] = [];
	const listen = (event: KeyboardEvent) => seen.push(event.defaultPrevented);
	document.addEventListener('keydown', listen);

	separators()[0].dispatchEvent(
		new KeyboardEvent('keydown', {
			key: 'ArrowRight',
			bubbles: true,
			cancelable: true,
			[`${modifier === 'Control' ? 'ctrl' : modifier.toLowerCase()}Key`]: true
		})
	);
	document.removeEventListener('keydown', listen);

	expect(percentages()).toEqual([50, 50]);
	expect(seen).toEqual([false]);
});

test('each press that changes something reports once, after the sizes are stored', async () => {
	const calls: string[] = [];
	const onresize = vi.fn(() => void calls.push('resize'));
	const onresizeend = vi.fn(() => void calls.push('end'));
	const onsizes = vi.fn();
	const bound = vi.fn();
	const panes = panesOf({ max: 60, note: 'kept' }, 'b');
	await focused({ panes, step: 10, onresize, onresizeend, onsizes, onbound: bound });

	await userEvent.keyboard('{ArrowRight}');
	const shared = {
		sizes: { a: 60, b: 40 },
		before: panes[0],
		after: panes[1],
		source: 'keyboard',
		event: expect.any(KeyboardEvent)
	};

	expect(onresize).toHaveBeenCalledExactlyOnceWith({
		...shared,
		previousSizes: { a: 50, b: 50 }
	});
	expect(onresizeend).toHaveBeenCalledExactlyOnceWith({ ...shared, startSizes: { a: 50, b: 50 } });
	expect(onsizes).toHaveBeenLastCalledWith({ a: 60, b: 40 });
	// `sizes` is already the new value inside `onresize`, not only afterwards.
	expect(bound).toHaveBeenCalledExactlyOnceWith({ a: 60, b: 40 });

	await userEvent.keyboard('{ArrowRight}{End}');
	expect(calls).toEqual(['resize', 'end']);
});

test('disabled leaves the keys alone and takes the separators out of the tab order', async () => {
	const onresize = vi.fn();
	const screen = await focused({ panes: panesOf('a', 'b'), onresize });
	await screen.rerender({ disabled: true });

	separators()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
	await userEvent.click(screen.getByLabelText('Field a'));
	await userEvent.tab();

	expect(onresize).not.toHaveBeenCalled();
	expect(separators()[0]).toHaveAttribute('aria-disabled', 'true');
	expect(document.activeElement).toBe(screen.getByLabelText('Field b').element());
});

test('a key in a pane or in a nested SplitPane does not move the outer separator', async () => {
	const nested = panesOf('x', 'y');
	const screen = await renderSplit({ panes: panesOf({ nested }, 'b') });
	const inner = screen.getByTestId('nested').element() as HTMLElement;

	separators(inner)[0].focus();
	await userEvent.keyboard('{ArrowRight}{ArrowDown}');
	await userEvent.click(screen.getByLabelText('Field b'));
	await userEvent.keyboard('{Home}');

	expect(percentages()).toEqual([50, 50]);
	expect(separators(inner)[0]).toHaveAttribute('aria-valuenow', '55');
});
