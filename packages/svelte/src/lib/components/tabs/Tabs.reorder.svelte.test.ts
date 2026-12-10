import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import TabsTestHost from './TabsTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const tab = (screen: Screen, name: string) => screen.getByRole('tab', { name });
const focus = (screen: Screen, name: string) =>
	(tab(screen, name).element() as HTMLElement).focus();
const names = (screen: Screen) =>
	screen
		.getByRole('tab')
		.elements()
		.map((element) => element.textContent?.trim());
const grip = (screen: Screen, name: string) =>
	tab(screen, name).element().querySelector<HTMLElement>('[data-ui-tabs-reorder]')!;
const altShift = (key: string) => `{Alt>}{Shift>}{${key}}{/Shift}{/Alt}`;

function pointer(
	type: string,
	target: Element,
	at: { x: number; y: number },
	pointerType = 'mouse'
): void {
	target.dispatchEvent(
		new PointerEvent(type, {
			pointerId: 7,
			button: 0,
			clientX: at.x,
			clientY: at.y,
			pointerType,
			bubbles: true
		})
	);
}

const centre = (element: Element) => {
	const box = element.getBoundingClientRect();

	return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** Presses `source`, moves past `target` and releases there, or stops short of the release. */
async function drag(
	source: Element,
	target: Element,
	options: { release?: boolean; type?: string } = {}
) {
	const { release = true, type = 'mouse' } = options;
	const end = { x: target.getBoundingClientRect().right - 2, y: centre(target).y };

	pointer('pointerdown', source, centre(source), type);
	pointer('pointermove', source, end, type);
	if (release) pointer('pointerup', source, end, type);
	await Promise.resolve();
}

test('Alt+Shift+Arrow moves the focused tab, refocuses it and reports the move', async () => {
	const onreorder = vi.fn();
	const screen = await render(TabsTestHost, { reorderable: true, activation: 'manual', onreorder });

	focus(screen, 'Overview');
	await userEvent.keyboard(altShift('ArrowRight'));

	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Overview', 'Activity', 'Settings']);
	expect(onreorder).toHaveBeenCalledWith(
		expect.objectContaining({
			value: 'overview',
			fromIndex: 0,
			toIndex: 1,
			direction: 'next',
			source: 'keyboard',
			item: expect.objectContaining({ id: 'overview' }),
			beforeItem: expect.objectContaining({ id: 'disabled' }),
			afterItem: expect.objectContaining({ id: 'activity' })
		})
	);
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('overview');
});

test('a keyboard move refocuses a tab without selecting it', async () => {
	const screen = await render(TabsTestHost, { reorderable: true, activation: 'manual' });

	focus(screen, 'Activity');
	await userEvent.keyboard(altShift('ArrowLeft'));

	await expect.poll(() => names(screen)).toEqual(['Overview', 'Activity', 'Disabled', 'Settings']);
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'false');
});

test('Alt+Shift+Arrow stops at the ends and ignores a tab list that does not reorder', async () => {
	const onreorder = vi.fn();
	const reordering = await render(TabsTestHost, { reorderable: true, onreorder });

	focus(reordering, 'Overview');
	await userEvent.keyboard(altShift('ArrowLeft'));
	expect(onreorder).not.toHaveBeenCalled();
	reordering.unmount();

	const fixed = await render(TabsTestHost);

	focus(fixed, 'Overview');
	await userEvent.keyboard(altShift('ArrowRight'));
	expect(names(fixed)).toEqual(['Overview', 'Disabled', 'Activity', 'Settings']);
});

test('the vertical keys move tabs of a vertical list, and the tab advertises its shortcuts', async () => {
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'handle' },
		orientation: 'vertical',
		closable: true
	});

	await expect
		.element(tab(screen, 'Overview'))
		.toHaveAttribute('aria-keyshortcuts', 'Delete Alt+Shift+ArrowUp Alt+Shift+ArrowDown Shift+F10');
	focus(screen, 'Overview');
	await userEvent.keyboard(altShift('ArrowDown'));
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Overview', 'Activity', 'Settings']);
});

test('Shift+F10 opens the reorder menu, whose options follow the tab’s place', async () => {
	const onreorder = vi.fn();
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' }, onreorder });

	focus(screen, 'Overview');
	await userEvent.keyboard('{Shift>}{F10}{/Shift}');

	const later = screen.getByRole('button', { name: 'Move later' });

	await expect.element(later).toHaveFocus();
	await expect.element(screen.getByRole('button', { name: 'Move earlier' })).toBeDisabled();
	await expect
		.element(screen.getByRole('dialog', { name: 'Overview' }))
		.toHaveAttribute('data-ui-tabs-reorder-menu');
	expectContract(screen.getByTestId('tabs').element(), 'tabs', {
		ignore: ['data-testid', ...sortableMarkup],
		with: ['floating']
	});

	await later.click();

	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Overview', 'Activity', 'Settings']);
	expect(onreorder).toHaveBeenCalledWith(expect.objectContaining({ source: 'menu' }));
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

// What the sortable attachment adds to the markup it is attached to.
const sortableMarkup = [
	'data-sortable-id',
	'data-ui-sortable-zone',
	'data-ui-sortable-visual',
	'data-ui-sortable-item',
	'data-ui-sortable-handle',
	'data-ui-sortable-has-handle',
	'data-ui-sortable-live',
	'data-ui-draggable',
	'data-ui-drag-handle'
];

test('the grip opens the menu, a second click closes it and Escape returns focus to the tab', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });
	const menu = screen.getByRole('dialog');

	grip(screen, 'Activity').click();
	await expect.element(menu).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Move earlier' })).toHaveFocus();

	await userEvent.keyboard('{Escape}');
	await expect.element(menu).not.toBeInTheDocument();
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	// Returning focus is not a selection: Overview stays selected.
	await expect.element(tab(screen, 'Overview')).toHaveAttribute('aria-selected', 'true');

	grip(screen, 'Activity').click();
	await expect.element(menu).toBeVisible();
	grip(screen, 'Activity').click();
	await expect.element(menu).not.toBeInTheDocument();
});

test('a press outside closes the menu without moving focus', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });
	const menu = screen.getByRole('dialog');

	grip(screen, 'Activity').click();
	await expect.element(menu).toBeVisible();
	await screen.getByTestId('value').click();

	await expect.element(menu).not.toBeInTheDocument();
	expect(tab(screen, 'Activity').element()).not.toBe(document.activeElement);
	expect(document.activeElement).toBe(document.body);
});

test('focus moving outside closes the menu where it is', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });
	const load = screen.getByRole('button', { name: 'Load tabs' });

	grip(screen, 'Activity').click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	(load.element() as HTMLElement).focus();

	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(load).toHaveFocus();
});

test('a disabled tab has no menu and the grip does not take focus or selection', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });
	const press = new PointerEvent('pointerdown', { bubbles: true, cancelable: true });

	grip(screen, 'Disabled').click();
	grip(screen, 'Activity').dispatchEvent(press);

	expect(screen.getByRole('dialog').elements()).toHaveLength(0);
	expect(press.defaultPrevented).toBe(true);
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'false');
	expect(grip(screen, 'Activity').getAttribute('aria-hidden')).toBe('true');
	expect(grip(screen, 'Activity').hasAttribute('tabindex')).toBe(false);
});

test('dragging the grip moves the tab and keeps the selection', async () => {
	const onreorder = vi.fn();
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' }, onreorder });

	await drag(grip(screen, 'Overview'), tab(screen, 'Activity').element());

	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Overview', 'Settings']);
	expect(onreorder).toHaveBeenCalledWith(
		expect.objectContaining({ value: 'overview', fromIndex: 0, toIndex: 2, source: 'pointer' })
	);
	await expect.element(tab(screen, 'Overview')).toHaveAttribute('aria-selected', 'true');
});

test('dragging the whole tab moves it, while a click still selects', async () => {
	const onreorder = vi.fn();
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'tab' },
		onreorder,
		initialValue: 'activity'
	});

	await drag(tab(screen, 'Overview').element(), tab(screen, 'Activity').element());

	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Overview', 'Settings']);
	expect(onreorder).toHaveBeenCalledWith(expect.objectContaining({ source: 'pointer' }));
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'true');
	expect(screen.getByRole('button', { name: 'Move later' }).elements()).toHaveLength(0);

	await tab(screen, 'Settings').click();
	await expect.element(tab(screen, 'Settings')).toHaveAttribute('aria-selected', 'true');
	await expect.element(tab(screen, 'Settings')).toHaveFocus();
});

test('touch does not drag whole tabs, which keep scrolling', async () => {
	const onreorder = vi.fn();
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'tab' }, onreorder });

	await drag(tab(screen, 'Overview').element(), tab(screen, 'Activity').element(), {
		type: 'touch'
	});

	expect(onreorder).not.toHaveBeenCalled();
});

test('a disabled tab cannot be dragged', async () => {
	const onreorder = vi.fn();
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' }, onreorder });

	await drag(grip(screen, 'Disabled'), tab(screen, 'Activity').element());

	expect(onreorder).not.toHaveBeenCalled();
	expect(names(screen)).toEqual(['Overview', 'Disabled', 'Activity', 'Settings']);
});

test('reports the drag to onvisualchange and hides the indicator while it lasts', async () => {
	const onvisualchange = vi.fn();
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'handle', onvisualchange }
	});
	const indicator = document.querySelector<HTMLElement>('[data-ui-tabs-indicator]')!;

	await drag(grip(screen, 'Overview'), tab(screen, 'Activity').element(), { release: false });

	expect(getComputedStyle(indicator).visibility).toBe('hidden');
	expect(onvisualchange).toHaveBeenCalledWith(
		expect.objectContaining({ phase: 'active', reason: 'start', value: 'overview' })
	);

	const end = centre(tab(screen, 'Activity').element());

	pointer('pointerup', grip(screen, 'Overview'), end);
	await expect.poll(() => getComputedStyle(indicator).visibility).toBe('visible');
	expect(onvisualchange).toHaveBeenCalledWith(
		expect.objectContaining({ phase: 'idle', reason: 'drop', value: 'overview' })
	);
});

test('the bundled displacement can be turned off', async () => {
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'handle', visual: 'none' }
	});
	const list = screen.getByRole('tablist').element();

	expect(list.getAttribute('data-ui-sortable-visual')).toBe('none');
});

test('the list is busy and moves are held back while onreorder is pending', async () => {
	const onclose = vi.fn();
	// The move stays in flight until released, however slowly the runner gets to the checks.
	let release!: () => void;
	const reorderGate = new Promise<void>((resolve) => (release = resolve));
	const screen = await render(TabsTestHost, {
		reorderable: true,
		closable: true,
		reorderGate,
		onclose
	});

	focus(screen, 'Overview');
	await userEvent.keyboard(altShift('ArrowRight'));
	await expect.element(screen.getByRole('tablist')).toHaveAttribute('aria-busy', 'true');

	// The move is still in flight: the gate holds it.
	const overview = tab(screen, 'Overview').element();

	overview.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
	overview.dispatchEvent(
		new KeyboardEvent('keydown', {
			key: 'ArrowRight',
			altKey: true,
			shiftKey: true,
			bubbles: true
		})
	);
	expect(onclose).not.toHaveBeenCalled();

	release();
	await expect.element(screen.getByRole('tablist')).not.toHaveAttribute('aria-busy');
	expect(onclose).not.toHaveBeenCalled();
	expect(names(screen)).toEqual(['Disabled', 'Overview', 'Activity', 'Settings']);
});

test('reports a rejected onreorder and clears the pending state', async () => {
	const onreordererror = vi.fn();
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'handle' },
		reorderDelay: 10,
		rejectReorder: true,
		onreordererror
	});

	await drag(grip(screen, 'Overview'), tab(screen, 'Activity').element());

	await expect.element(screen.getByRole('tablist')).not.toHaveAttribute('aria-busy');
	expect(onreordererror).toHaveBeenCalledWith(
		expect.objectContaining({ message: 'Reorder failed' }),
		expect.objectContaining({ value: 'overview', source: 'pointer' })
	);
	expect(names(screen)).toEqual(['Overview', 'Disabled', 'Activity', 'Settings']);
});

test('reports an onreorder that resolves without moving the tab', async () => {
	const onreordererror = vi.fn();
	const screen = await render(TabsTestHost, {
		reorderable: true,
		ignoreReorder: true,
		onreordererror
	});

	focus(screen, 'Overview');
	await userEvent.keyboard(altShift('ArrowRight'));

	await expect.poll(() => onreordererror.mock.calls.length).toBe(1);
	expect(onreordererror.mock.calls[0][0]).toEqual(
		expect.objectContaining({ message: 'Tabs onreorder did not move "overview" to index 1.' })
	);
	expect(onreordererror.mock.calls[0][1]).toEqual(
		expect.objectContaining({ value: 'overview', source: 'keyboard' })
	);
});

test('a committed move snaps the indicator to the selected tab', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });
	const indicator = document.querySelector<HTMLElement>('[data-ui-tabs-indicator]')!;
	const snapped = vi.fn();
	const observer = new MutationObserver(() => snapped(indicator.hasAttribute('data-snap')));

	observer.observe(indicator, { attributes: true, attributeFilter: ['data-snap'] });
	await drag(grip(screen, 'Overview'), tab(screen, 'Activity').element());

	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Overview', 'Settings']);
	await expect.poll(() => snapped.mock.calls.flat()).toEqual([true, false]);
	await expect
		.poll(() => indicator.getBoundingClientRect().x)
		.toBe(tab(screen, 'Overview').element().getBoundingClientRect().x);
	observer.disconnect();
});
