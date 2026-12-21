// What happens to the panes and the stored sizes while a resize goes on or is done.
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { SplitPaneModel } from './split-pane-model.svelte.js';
import {
	lengthFor,
	panesOf,
	percentages,
	renderSplit,
	separators
} from '../../test/split-pane-fixtures.js';
import type { SplitPanePane, SplitPaneSizes } from './types.js';

/** Presses ArrowRight on the first separator of a model that runs `onresize`, and returns what `onresizeend` got. */
function press(
	panes: SplitPanePane[],
	onresize: (model: SplitPaneModel<SplitPanePane>) => void,
	disabled = () => false,
	sizes: () => SplitPaneSizes | undefined = () => undefined
) {
	const onresizeend = vi.fn();
	const root = document.createElement('div');
	const separator = document.createElement('div');
	const event = Object.defineProperty(
		new KeyboardEvent('keydown', { key: 'ArrowRight' }),
		'currentTarget',
		{
			value: separator
		}
	);

	root.style.cssText = 'width: 300px; height: 100px';
	root.append(separator);
	document.body.append(root);

	const cleanup = $effect.root(() => {
		const model: SplitPaneModel<SplitPanePane> = new SplitPaneModel({
			panes: () => panes,
			sizes,
			orientation: () => 'horizontal',
			step: () => 5,
			disabled,
			collapsed: () => undefined,
			store: () => {},
			oncollapsedchange: () => {},
			onresize: () => onresize(model),
			onresizeend
		});

		model.observe(root);
		model.keydown('a', event as never);
	});

	cleanup();
	root.remove();

	return onresizeend;
}

test('a pane list changed in place during a key press does not change what the event reports', () => {
	const panes = $state<SplitPanePane[]>([...panesOf('a', 'b', 'c')]);
	const onresizeend = press(panes, () => void panes.splice(0, 1));

	expect(onresizeend).toHaveBeenCalledOnce();
	expect(Object.keys(onresizeend.mock.lastCall![0].sizes)).toEqual(['a', 'b', 'c']);
	expect(onresizeend.mock.lastCall![0].before.id).toBe('a');
});

test('startSizes keeps an absent pane as it was, sizes shows what onresize changed', () => {
	const panes = [...panesOf('a', 'b')];
	let stored = $state<SplitPaneSizes>({ a: 40, b: 40, c: 20 });
	const onresizeend = press(
		panes,
		() => (stored = { ...stored, c: 10 }),
		() => false,
		() => stored
	);
	const event = onresizeend.mock.lastCall![0];

	expect(event.startSizes.c).toBe(20);
	expect(event.sizes.c).toBe(10);
});

test('a key press that is interrupted by its own onresize ends once without throwing', () => {
	const panes = $state<SplitPanePane[]>([...panesOf('a', 'b', 'c')]);
	let disabled = $state(false);
	const onresizeend = press(
		panes,
		(model) => {
			disabled = true;
			model.interrupt();
		},
		() => disabled
	);

	expect(onresizeend).toHaveBeenCalledOnce();
});

test('a pane that is gone keeps its stored size through a resize and gets it back', async () => {
	const onsizes = vi.fn();
	const onresizeend = vi.fn();
	const all = panesOf({ size: 40 }, { size: 40 }, { size: 20 });
	const screen = await renderSplit({
		panes: all,
		sizes: { a: 40, b: 40, c: 20 },
		onsizes,
		onresizeend
	});

	await screen.rerender({ panes: all.slice(0, 2), width: lengthFor(2) });
	separators()[0].focus();
	await userEvent.keyboard('{ArrowRight}');

	const stored = onsizes.mock.lastCall![0] as SplitPaneSizes;
	const event = onresizeend.mock.lastCall![0];

	expect(stored).toEqual({ a: 55, b: 45, c: 20 });
	expect(event.sizes).toEqual(stored);
	expect(event.startSizes).toEqual({ a: 50, b: 50, c: 20 });

	await screen.rerender({ panes: all, width: lengthFor(3) });
	const live = percentages();

	await screen.unmount();
	await renderSplit({ panes: all, sizes: stored });

	expect(live[2]).toBeCloseTo((20 / 120) * 100, 0);
	expect(percentages()).toEqual(live);
});
