// Collapsing and opening panes by the pointer, the keyboard and the app.
import { flushSync } from 'svelte';
import { describe, expect, test, vi } from 'vitest';
import { mouse, mouseDrag, mouseSwipe } from '../../test/real-pointer.js';
import {
	collapsedPanes,
	lengthFor,
	paneElements,
	panesOf,
	path,
	percentages,
	pixels,
	press,
	renderSplit,
	ROOM,
	separators,
	settle,
	type HostPanes
} from '../../test/split-pane-fixtures.js';

/** Three panes of 30, 40 and 30 percent that are at least 20; those named can collapse. */
const three = (...collapsible: string[]): HostPanes =>
	panesOf(
		...[30, 40, 30].map((size, at) => ({
			size,
			min: 20,
			collapsible: collapsible.includes('abc'[at])
		}))
	);

describe('dragging', () => {
	test('collapses a pane under half its smallest size and opens it again in one drag', async () => {
		const oncollapsedchange = vi.fn();
		const onresizeend = vi.fn();
		await renderSplit({ panes: three('a'), oncollapsedchange, onresizeend });
		const [from, held] = path(separators()[0], { x: -57 });
		const past = { x: from.x - 63, y: from.y };

		await mouseDrag(from, held);
		expect(percentages()).toEqual([20, 50, 30]);
		expect(collapsedPanes()).toEqual([]);

		await mouse('Dragged', past);
		expect(percentages()).toEqual([0, 70, 30]);
		expect(collapsedPanes()).toEqual(['a']);

		await mouse('Dragged', from);
		expect(percentages()).toEqual([30, 40, 30]);
		expect(collapsedPanes()).toEqual([]);
		expect(onresizeend).not.toHaveBeenCalled();

		await mouse('Released', from);
		expect(oncollapsedchange.mock.calls).toEqual([[['a']], [[]]]);
		expect(onresizeend).toHaveBeenCalledOnce();
	});

	test('a pane collapsed by an earlier drag opens at half its smallest size', async () => {
		await renderSplit({ panes: three('c') });
		await mouseSwipe(...path(separators()[1], { x: 80 }));
		expect(collapsedPanes()).toEqual(['c']);
		const [from, held] = path(separators()[1], { x: -27 });

		await mouseDrag(from, held);
		expect(percentages()).toEqual([30, 70, 0]);

		await mouse('Dragged', { x: from.x - 33, y: from.y });
		expect(percentages()).toEqual([30, 50, 20]);
		expect(collapsedPanes()).toEqual([]);
		await mouse('Released', from);
	});

	test('a change of collapsed by the app ends the drag at the sizes it reached', async () => {
		const onresizeend = vi.fn();
		const onresize = vi.fn();
		const screen = await renderSplit({ panes: three('c'), onresize, onresizeend });
		const [from, to] = path(separators()[0], { x: 15 });
		await mouseDrag(from, to);

		await screen.rerender({ collapsed: ['c'] });
		expect(onresizeend).toHaveBeenCalledOnce();
		onresize.mockClear();
		await mouse('Dragged', { x: to.x + 15, y: to.y });
		await mouse('Released', to);

		expect(onresize).not.toHaveBeenCalled();
		expect(onresizeend).toHaveBeenCalledOnce();
		expect(collapsedPanes()).toEqual(['c']);
		expect(percentages()).toEqual([50, 50, 0]);
	});
});

describe('keyboard', () => {
	test.each([
		['first', 'a', 0, [0, 70, 30]],
		['middle', 'b', 0, [70, 0, 30]],
		['middle', 'b', 1, [30, 0, 70]],
		['last', 'c', 1, [30, 70, 0]]
	])('Enter collapses and opens the %s pane (%s, separator %d)', async (_name, id, at, sizes) => {
		await renderSplit({ panes: three(id) });

		await press(at, '{Enter}');
		expect(percentages()).toEqual(sizes);
		expect(collapsedPanes()).toEqual([id]);

		await press(at, '{Enter}');
		expect(percentages()).toEqual([30, 40, 30]);
		expect(collapsedPanes()).toEqual([]);
	});

	test.each([
		['first', 'a', 0, '{ArrowLeft}', '{ArrowRight}', [0, 70, 30], [20, 50, 30]],
		['middle', 'b', 0, '{ArrowRight}', '{ArrowLeft}', [70, 0, 30], [50, 20, 30]],
		['middle', 'b', 1, '{ArrowLeft}', '{ArrowRight}', [30, 0, 70], [30, 20, 50]],
		['last', 'c', 1, '{ArrowRight}', '{ArrowLeft}', [30, 70, 0], [30, 50, 20]]
	])(
		'arrow keys collapse and open the %s pane (%s, separator %d)',
		async (_name, id, at, toward, away, collapsed, opened) => {
			await renderSplit({ panes: three(id), step: 20 });

			await press(at, toward);
			expect(percentages()).toEqual(opened);
			expect(collapsedPanes()).toEqual([]);

			await press(at, toward);
			expect(percentages()).toEqual(collapsed);
			expect(collapsedPanes()).toEqual([id]);

			await press(at, away);
			expect(percentages()).toEqual(opened);
			expect(collapsedPanes()).toEqual([]);
		}
	);

	test('an arrow key collapses a neighbour when the pane that grows cannot', async () => {
		const panes = panesOf(
			{ size: 70, max: 70, collapsible: true },
			{ size: 30, min: 10, collapsible: true }
		);
		await renderSplit({ panes });

		await press(0, '{ArrowRight}');

		expect(collapsedPanes()).toEqual(['b']);
		expect(percentages()).toEqual([100, 0]);
	});

	test('Enter takes the pane before the separator when both can collapse', async () => {
		await renderSplit({ panes: three('a', 'b') });

		await press(0, '{Enter}');

		expect(collapsedPanes()).toEqual(['a']);
	});

	test('Enter is left alone when neither neighbour can collapse', async () => {
		const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
		await renderSplit({ panes: three('c') });

		separators()[0].dispatchEvent(event);

		expect(event.defaultPrevented).toBe(false);
		expect(collapsedPanes()).toEqual([]);
	});

	test('holding Enter toggles once', async () => {
		const oncollapsedchange = vi.fn();
		await renderSplit({ panes: three('a'), oncollapsedchange });
		await press(0, '{Enter}');

		separators()[0].dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true })
		);

		expect(oncollapsedchange).toHaveBeenCalledOnce();
	});

	test('Home and End collapse nothing, and End opens a collapsed pane', async () => {
		await renderSplit({ panes: three('a', 'b') });

		await press(0, '{Home}{Home}');
		expect(percentages()).toEqual([20, 50, 30]);

		await press(0, '{Enter}');
		expect(collapsedPanes()).toEqual(['a']);

		await press(0, '{End}');
		expect(percentages()).toEqual([60, 20, 20]);
		expect(collapsedPanes()).toEqual([]);
	});

	test('the callbacks run in order, once the change is stored', async () => {
		const calls: unknown[] = [];
		const told = (name: string) => () => {
			flushSync();
			calls.push([name, collapsedPanes()]);
		};

		await renderSplit({
			panes: three('a'),
			oncollapsedchange: told('collapsed'),
			onresize: told('resize'),
			onresizeend: told('end')
		});

		await press(0, '{Enter}');

		expect(calls).toEqual([
			['collapsed', ['a']],
			['resize', ['a']],
			['end', ['a']]
		]);
	});

	test('disabled stops the person but not the app', async () => {
		const screen = await renderSplit({ panes: three('a'), disabled: true });

		separators()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		await mouseSwipe(...path(separators()[0], { x: -80 }));
		expect(collapsedPanes()).toEqual([]);

		await screen.rerender({ collapsed: ['a'] });

		expect(collapsedPanes()).toEqual(['a']);
	});
});

describe('opening gives the room back', () => {
	/** Panes of 25, 30 and 45; the middle one is at its largest. */
	const capped = (...collapsible: string[]): HostPanes =>
		panesOf(
			...[25, 30, 45].map((size, at) => ({
				size,
				min: at === 0 ? 20 : undefined,
				max: at === 1 ? 30 : undefined,
				collapsible: collapsible.includes('abc'[at])
			}))
		);

	test('Enter opens a pane at the sizes from before, also beside a pane at its max', async () => {
		await renderSplit({ panes: capped('a') });

		await press(0, '{Enter}');
		expect(percentages()).toEqual([0, 30, 70]);

		await press(0, '{Enter}');
		expect(percentages()).toEqual([25, 30, 45]);
	});

	test('an arrow key opens it as well, and so does a key after a drag collapsed it', async () => {
		await renderSplit({ panes: capped('a'), step: 5 });
		await mouseSwipe(...path(separators()[0], { x: -80 }));
		expect(percentages()).toEqual([0, 30, 70]);

		await press(0, '{Enter}');
		expect(percentages()).toEqual([25, 30, 45]);

		await press(0, '{ArrowLeft}');
		await press(0, '{ArrowLeft}');
		expect(percentages()).toEqual([0, 30, 70]);

		await press(0, '{ArrowRight}');
		expect(percentages()).toEqual([20, 30, 50]);
	});

	test('panes collapsed one after the other open back the same way', async () => {
		await renderSplit({ panes: capped('a', 'c') });

		await press(0, '{Enter}');
		await press(1, '{Enter}');
		expect(percentages()).toEqual([0, 100, 0]);

		await press(1, '{Enter}');
		expect(percentages()).toEqual([0, 30, 70]);

		await press(0, '{Enter}');
		expect(percentages()).toEqual([25, 30, 45]);
	});
});

describe('collapsed by the app', () => {
	test('the open panes share the room in proportion, and nothing is written', async () => {
		const oncollapsedchange = vi.fn();
		const onsizes = vi.fn();
		const panes = panesOf({ size: 40, collapsible: true }, { size: 20 }, { size: 40 });
		const screen = await renderSplit({ panes, oncollapsedchange, onsizes });

		await screen.rerender({ collapsed: ['a'] });
		expect(percentages()).toEqual([0, 33.3, 66.7]);

		await screen.rerender({ collapsed: [] });
		expect(percentages()).toEqual([40, 20, 40]);
		expect(oncollapsedchange).not.toHaveBeenCalled();
		expect(onsizes.mock.calls).toEqual([[undefined]]);
	});

	test('a pane the person collapsed comes back at its size', async () => {
		const screen = await renderSplit({ panes: three('a') });
		await press(0, '{Enter}');

		await screen.rerender({ collapsed: [] });

		expect(percentages()[0]).toBe(30);
		expect(percentages()[1] / percentages()[2]).toBeCloseTo(7 / 3, 1);
	});

	test('unknown panes and panes that cannot collapse are ignored but kept', async () => {
		const oncollapsedchange = vi.fn();
		await renderSplit({ panes: three('a'), collapsed: ['gone', 'b'], oncollapsedchange });
		expect(collapsedPanes()).toEqual([]);

		await press(0, '{Enter}');

		expect(oncollapsedchange).toHaveBeenCalledExactlyOnceWith(['gone', 'b', 'a']);
	});

	test('all panes collapsed leave only the separators, which open them again', async () => {
		await renderSplit({ panes: three('a', 'b', 'c'), collapsed: ['a', 'b', 'c'] });
		expect(pixels()).toEqual([0, 0, 0]);
		expect(separators().map((each) => each.getAttribute('aria-valuenow'))).toEqual(['0', '0']);

		await press(0, '{Enter}');

		expect(percentages()).toEqual([100, 0, 0]);
	});
});

test('a collapsed pane is inert, keeps its state and tells its snippet and separator', async () => {
	const screen = await renderSplit({ panes: three('a') });
	const field = screen.getByLabelText('Field a');
	const [pane] = paneElements();

	await field.fill('typed');

	await press(0, '{Enter}');
	expect(pane).toHaveAttribute('inert');
	expect(pane.querySelector('output')).toHaveTextContent('0.0 collapsed');
	expect(separators()[0]).toHaveAttribute('aria-valuemin', '0');
	expect(separators()[0]).toHaveAttribute('aria-valuenow', '0');

	await press(0, '{Enter}');
	expect(pane).not.toHaveAttribute('inert');
	expect(pane.querySelector('output')).not.toHaveTextContent('collapsed');
	await expect.element(field).toHaveValue('typed');
});

/** What every collapsible pane below has. */
const pane = { collapsible: true };

test.each<[name: string, panes: HostPanes]>([
	['one pane at its max', panesOf(pane, { max: 30 })],
	['pixels', panesOf({ ...pane, min: '60px' }, { max: '90px' }, { size: 10, max: 20 })],
	['room enough', panesOf(pane, { max: '90px' }, { size: 10 })],
	['size 0 beside one at its max', panesOf(pane, { size: 0 }, { size: 60, max: 50 })],
	['size 0 with a max', panesOf(pane, { size: 0, max: 20 }, { size: 60, max: '90px' })],
	['a tiny size', panesOf(pane, { size: 0.00001 }, { size: 0 }, { size: 60, max: 50 })],
	['only sizes of 0', panesOf({ ...pane, size: 100 }, { size: 0, max: 20 }, { size: 0 })]
])(
	'a collapsed pane is 0 wide and leaves no gap, and the browser shows the sizes told: %s',
	async (_name, panes) => {
		for (const orientation of ['horizontal', 'vertical'] as const) {
			const screen = await renderSplit({ panes, orientation, collapsed: ['a'] });
			await settle();
			const told = paneElements().map((each) =>
				parseFloat(each.querySelector('output')!.textContent)
			);

			expect(pixels()[0]).toBe(0);
			expect(pixels().reduce((sum, size) => sum + size, 0)).toBeCloseTo(ROOM, 1);
			pixels().forEach((size, at) => expect(size).toBeCloseTo((told[at] / 100) * ROOM, 0));
			await screen.unmount();
		}
	}
);

test('a layout stored after collapsing and resizing renders the same, also when it opens', async () => {
	const onsizes = vi.fn();
	const panes = three('a', 'c');
	const width = lengthFor(3);
	const screen = await renderSplit({ panes, onsizes });
	await press(0, '{Enter}');
	await press(1, '{ArrowLeft}');
	const live = percentages();
	expect(live).toEqual([0, 65, 35]);

	await screen.unmount();
	const sizes = onsizes.mock.lastCall![0];
	const fresh = await renderSplit({ panes, sizes, collapsed: ['a'], width });
	expect(percentages()).toEqual(live);

	await press(0, '{Enter}');
	expect(percentages()).toEqual([30, 35, 35]);
	await fresh.unmount();
});
