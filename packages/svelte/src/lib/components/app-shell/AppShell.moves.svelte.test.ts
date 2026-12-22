// Moving regions with the controller: layout writes, view transitions, mounting, focus and scroll.
import { flushSync } from 'svelte';
import { onTestFinished, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import AppShellMovesTestHost from './AppShellMovesTestHost.svelte';
import { box, regionElement, regionOrder } from '../../test/app-shell-fixtures.js';
import { Moves, movesLayouts, type MovesLayouts } from '../../test/app-shell-shell.js';
import type { AppShellController, AppShellTransition } from './types.js';

type Controller = AppShellController<typeof Moves.definition>;

const [header, tools, panel] = movesLayouts.default;
const rail = () => document.querySelector<HTMLElement>('[data-testid="rail"]');
const bar = () => document.querySelector<HTMLElement>('[data-testid="bar"]');

/** Renders the move host; returns it, its controller and a spy told the bound layouts. */
async function renderMoves(
	props: { layouts?: MovesLayouts; transition?: AppShellTransition } = {}
) {
	const onlayouts = vi.fn<(layouts: MovesLayouts) => void>();
	let controller!: Controller;

	const screen = await render(AppShellMovesTestHost, {
		...props,
		onlayouts,
		oncontroller: (given) => (controller = given)
	});
	onlayouts.mockClear();

	return { controller, onlayouts, screen };
}

/** Spies on `document.startViewTransition`, which runs the update and tells what it saw after. */
function spyTransitions() {
	const seen: (string | undefined)[] = [];
	const spy = vi.spyOn(document, 'startViewTransition').mockImplementation((update) => {
		(update as () => void)();
		seen.push(regionElement('tools')?.dataset.edge);

		return { ready: Promise.resolve() } as ViewTransition;
	});

	onTestFinished(() => spy.mockRestore());

	return { spy, seen };
}

/** Takes `document.startViewTransition` away until the test ends, like a browser without it. */
function withoutViewTransitions(): void {
	const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'startViewTransition')!;

	Reflect.deleteProperty(Document.prototype, 'startViewTransition');
	onTestFinished(
		() => void Object.defineProperty(Document.prototype, 'startViewTransition', descriptor)
	);
}

test('a move whose component stays re-places the region and keeps it mounted, scrolled and focused', async () => {
	const { spy } = spyTransitions();
	const { controller, onlayouts } = await renderMoves();
	const element = regionElement('tools')!;
	const list = rail()!;

	await userEvent.click(page.getByRole('textbox', { name: 'Rail field' }));
	element.scrollTop = 120;
	regionElement('content')!.scrollTop = 80;

	controller.move('tools', 'end');

	await expect.element(page.getByText('Rail on end')).toBeVisible();
	expect(spy).not.toHaveBeenCalled();
	expect(regionElement('tools')).toBe(element);
	expect(rail()).toBe(list);
	expect(element.scrollTop).toBe(120);
	expect(regionElement('content')!.scrollTop).toBe(80);
	expect(page.getByRole('textbox', { name: 'Rail field' })).toHaveFocus();
	expect(element).toHaveAttribute('data-edge', 'end');
	expect(box('tools')).toEqual([300, 40, 100, 260]);
	expect(regionOrder()).toEqual(['header', 'content', 'panel', 'tools']);
	expect(onlayouts).toHaveBeenLastCalledWith({
		default: [header, { ...tools, edge: 'end' }, panel]
	});
});

test('a move that keeps the DOM order re-places the region and leaves its popover open', async () => {
	const { controller } = await renderMoves();
	const popover = document.createElement('div');

	popover.popover = 'auto';
	rail()!.append(popover);
	popover.showPopover();

	controller.move('tools', 'start', 0);

	await expect.poll(() => box('tools')).toEqual([0, 0, 100, 300]);
	expect(regionOrder()).toEqual(['header', 'tools', 'content', 'panel']);
	expect(popover.matches(':popover-open')).toBe(true);
});

test('a move that swaps the component runs inside a view transition and flushes in its callback', async () => {
	const { spy, seen } = spyTransitions();
	const { controller, onlayouts } = await renderMoves();

	controller.move('tools', 'top', 0);

	expect(spy).toHaveBeenCalledOnce();
	expect(seen).toEqual(['top']);
	expect(rail()).toBeNull();
	expect(bar()).toHaveTextContent('Bar on top');
	expect(regionOrder()).toEqual(['tools', 'header', 'content', 'panel']);
	expect(onlayouts).toHaveBeenLastCalledWith({
		default: [{ region: 'tools', edge: 'top' }, header, panel]
	});
});

test('a real view transition applies the swap', async () => {
	const { controller } = await renderMoves();
	const transition = vi.spyOn(document, 'startViewTransition');

	onTestFinished(() => transition.mockRestore());
	controller.move('tools', 'bottom');

	await transition.mock.results[0].value.updateCallbackDone;

	expect(bar()).toHaveTextContent('Bar on bottom');
	expect(regionElement('tools')).toHaveAttribute('data-orientation', 'horizontal');
});

test('without the View Transition API a swap is applied directly', async () => {
	withoutViewTransitions();

	const { controller, onlayouts } = await renderMoves();

	controller.move('tools', 'top');

	await expect.element(page.getByText('Bar on top')).toBeVisible();
	expect(onlayouts).toHaveBeenCalledOnce();
});

test('transition: false applies a swap without a view transition', async () => {
	const { spy } = spyTransitions();
	const { controller } = await renderMoves({ transition: false });

	controller.move('tools', 'top');

	await expect.element(page.getByText('Bar on top')).toBeVisible();
	expect(spy).not.toHaveBeenCalled();
});

test('a transition function receives the update and runs it itself', async () => {
	const { spy } = spyTransitions();
	const updates: (() => void)[] = [];
	const { controller, onlayouts } = await renderMoves({
		transition: (update) => void updates.push(update)
	});

	controller.move('tools', 'top');

	expect(updates).toHaveLength(1);
	expect(onlayouts).not.toHaveBeenCalled();
	expect(rail()).not.toBeNull();

	updates[0]();

	expect(bar()).toHaveTextContent('Bar on top');
	expect(onlayouts).toHaveBeenCalledOnce();
	expect(spy).not.toHaveBeenCalled();
});

test.each([
	['start', 'a swap back while the first waits'],
	['end', 'a move that keeps the component while the swap waits']
] as const)(
	'commands apply in call order around a deferred update: top, then %s (%s)',
	async (edge, _case) => {
		const updates: (() => void)[] = [];
		const { controller } = await renderMoves({
			transition: (update) => void updates.push(update)
		});

		controller.move('tools', 'top');
		controller.move('tools', edge);
		for (const update of updates) update();
		flushSync();

		expect(regionElement('tools')).toHaveAttribute('data-edge', edge);
		expect(rail()).toHaveTextContent(`Rail on ${edge}`);
		expect(bar()).toBeNull();
	}
);

test('a move the definition does not allow does nothing', async () => {
	const { spy } = spyTransitions();
	const { controller, onlayouts } = await renderMoves();
	const anyController = controller as unknown as {
		move(region: string, edge: string, index?: number): void;
	};

	// @ts-expect-error The header may only be docked on top.
	controller.move('header', 'start');
	// @ts-expect-error The main region is never docked.
	controller.move('content', 'top');
	anyController.move('missing', 'top');
	controller.move('tools', 'start');

	await expect.element(page.getByText('Rail on start')).toBeVisible();
	expect(onlayouts).not.toHaveBeenCalled();
	expect(spy).not.toHaveBeenCalled();
	expect(regionOrder()).toEqual(['header', 'tools', 'content', 'panel']);
});

/** Runs `command` in an effect until the test ends; returns how often the effect ran. */
function inEffect(command: () => void): () => number {
	let runs = 0;

	const stop = $effect.root(() => {
		$effect(() => {
			runs += 1;
			command();
		});
	});

	onTestFinished(stop);
	flushSync();

	return () => runs;
}

test('a move made by an effect runs once, so a later move holds', async () => {
	const { controller } = await renderMoves({ transition: false });
	const runs = inEffect(() => controller.move('tools', 'top'));

	controller.move('tools', 'end');
	flushSync();

	expect(runs()).toBe(1);
	expect(regionElement('tools')).toHaveAttribute('data-edge', 'end');
});

test.each(['open', 'toggle'] as const)(
	'a region closed again stays closed after an effect called %s',
	async (command) => {
		const { controller } = await renderMoves();

		controller.close('panel');

		const runs = inEffect(() => controller[command]('panel'));

		controller.close('panel');
		flushSync();

		expect(runs()).toBe(1);
		expect(controller.isOpen('panel')).toBe(false);
	}
);

test('a move keeps the size along the same orientation and drops it across', async () => {
	withoutViewTransitions();

	const { controller, onlayouts } = await renderMoves();

	controller.move('panel', 'start', 0);
	await expect.poll(() => onlayouts.mock.calls.length).toBe(1);
	controller.move('tools', 'bottom');
	await expect.poll(() => onlayouts.mock.calls.length).toBe(2);

	expect(onlayouts).toHaveBeenLastCalledWith({
		default: [{ ...panel, edge: 'start' }, header, { region: 'tools', edge: 'bottom' }]
	});
	expect(box('panel')).toEqual([0, 0, 80, 300]);
});

test('a region left out of the layout is docked last and mounts in a view transition', async () => {
	const { spy } = spyTransitions();
	const { controller } = await renderMoves({ layouts: { default: [header, panel] } });

	expect(regionElement('tools')).toBeNull();

	controller.move('tools', 'start');

	expect(spy).toHaveBeenCalledOnce();
	expect(regionOrder()).toEqual(['header', 'tools', 'content', 'panel']);
	expect(rail()).toHaveTextContent('Rail on start');
});

test('the DOM order follows the reading order after moves, and the focus stays', async () => {
	withoutViewTransitions();

	const { controller } = await renderMoves({
		layouts: { default: [header, { ...tools, edge: 'end' }, panel] }
	});
	const field = page.getByRole('textbox', { name: 'Rail field' });

	await userEvent.click(field);

	for (const [edge, index, order] of [
		['start', 0, ['header', 'tools', 'content', 'panel']],
		['end', 2, ['header', 'content', 'tools', 'panel']],
		['end', 1, ['header', 'content', 'panel', 'tools']]
	] as const) {
		controller.move('tools', edge, index);

		await expect.poll(regionOrder).toEqual(order);
		expect(field).toHaveFocus();
	}

	await userEvent.click(page.getByRole('textbox', { name: 'Panel field' }));
	controller.move('panel', 'start', 0);

	await expect.poll(regionOrder).toEqual(['header', 'panel', 'content', 'tools']);
	expect(page.getByRole('textbox', { name: 'Panel field' })).toHaveFocus();
});

test('setPresentation changes how a docked region is shown and writes the layout', async () => {
	const { spy } = spyTransitions();
	const { controller, onlayouts } = await renderMoves();

	controller.setPresentation('panel', 'collapsible');

	await expect.element(regionElement('panel')!).toHaveAttribute('data-presentation', 'collapsible');
	expect(spy).not.toHaveBeenCalled();
	expect(onlayouts).toHaveBeenLastCalledWith({
		default: [header, tools, { ...panel, presentation: 'collapsible' }]
	});

	controller.setPresentation('panel', 'drawer');

	expect(spy).toHaveBeenCalledOnce();
	await expect.element(page.getByRole('dialog', { name: 'Panel' })).toBeVisible();
	expect(page.getByTestId('panel-content')).toHaveTextContent('Panel as drawer');
});

test('setPresentation ignores what is not allowed', async () => {
	const { controller, onlayouts } = await renderMoves({ layouts: { default: [header, panel] } });
	const anyController = controller as unknown as {
		setPresentation(region: string, presentation: string): void;
	};

	controller.setPresentation('header', 'drawer');
	controller.setPresentation('tools', 'stack');
	anyController.setPresentation('panel', 'floating');
	controller.setPresentation('panel', 'inline');

	await expect.element(regionElement('header')!).toHaveAttribute('data-presentation', 'inline');
	expect(onlayouts).not.toHaveBeenCalled();
});

test('a new layout from the app reorders the regions and keeps the focus and scrolling', async () => {
	const { screen } = await renderMoves();
	const element = regionElement('tools')!;

	await userEvent.click(page.getByRole('textbox', { name: 'Rail field' }));
	element.scrollTop = 60;
	await screen.rerender({ layouts: { default: [header, panel, { ...tools, edge: 'end' }] } });

	expect(regionOrder()).toEqual(['header', 'content', 'tools', 'panel']);
	expect(page.getByRole('textbox', { name: 'Rail field' })).toHaveFocus();
	expect(element.scrollTop).toBe(60);
});
