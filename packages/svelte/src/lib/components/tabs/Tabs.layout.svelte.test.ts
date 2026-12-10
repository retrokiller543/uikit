import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import TabsTestHost from './TabsTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const panels = () => document.querySelectorAll('[role="tabpanel"]');
const box = (screen: Screen, role: 'tablist' | 'tabpanel') =>
	screen.getByRole(role).element().getBoundingClientRect();
const px = (element: HTMLElement, name: string) =>
	Number.parseFloat(element.style.getPropertyValue(`--ui-tabs-indicator-${name}`));

test.each([
	['horizontal', 'start'],
	['horizontal', 'end'],
	['vertical', 'start'],
	['vertical', 'end']
] as const)(
	'a %s list at the %s comes before or after the panel',
	async (orientation, placement) => {
		const screen = await render(TabsTestHost, { orientation, placement, panelMount: 'active' });
		const list = box(screen, 'tablist');
		const panel = box(screen, 'tabpanel');
		const [first, second] = placement === 'start' ? [list, panel] : [panel, list];

		if (orientation === 'horizontal') expect(second.top).toBeGreaterThanOrEqual(first.bottom);
		else expect(second.left).toBeGreaterThanOrEqual(first.right);
	}
);

test.each([
	['always', 4, 4],
	['lazy', 1, 2],
	['active', 1, 1]
] as const)('panelMount %s mounts %i panels, then %i', async (panelMount, before, after) => {
	const screen = await render(TabsTestHost, { panelMount });

	expect(panels()).toHaveLength(before);
	await screen.getByRole('tab', { name: 'Activity' }).click();
	expect(panels()).toHaveLength(after);
	expect(document.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1);
	await expect.element(screen.getByRole('tabpanel', { name: 'Activity' })).toBeVisible();
});

test('a lazy panel stays mounted, hidden, once shown', async () => {
	const screen = await render(TabsTestHost, { panelMount: 'lazy' });
	const overview = screen.getByTestId('panel-overview').element();

	await screen.getByRole('tab', { name: 'Activity' }).click();
	expect(overview.isConnected).toBe(true);
	expect(overview.parentElement).toHaveAttribute('hidden');
	await screen.getByRole('tab', { name: 'Overview' }).click();
	expect(screen.getByTestId('panel-overview').element()).toBe(overview);
});

test('an active panel unmounts when another tab is selected', async () => {
	const screen = await render(TabsTestHost, { panelMount: 'active' });
	const overview = screen.getByTestId('panel-overview').element();

	await screen.getByRole('tab', { name: 'Activity' }).click();
	expect(overview.isConnected).toBe(false);
});

test('equal sizing gives every tab the same width, whatever its label', async () => {
	const screen = await render(TabsTestHost, { tabSizing: 'equal', withLabel: true });
	const list = screen.getByRole('tablist').element() as HTMLElement;
	const widths = () =>
		screen
			.getByRole('tab')
			.elements()
			.map((element) => Math.round(element.getBoundingClientRect().width));

	list.style.width = '600px';
	await expect.element(screen.getByTestId('tabs')).toHaveAttribute('data-sizing', 'equal');
	await expect.element(screen.getByRole('tablist')).toHaveAttribute('data-sizing', 'equal');
	await expect.poll(widths).toEqual([150, 150, 150, 150]);
});

test('content sizing sizes each tab to its label', async () => {
	const screen = await render(TabsTestHost);
	const [overview, disabled] = screen.getByRole('tab').elements();

	expect(overview.getBoundingClientRect().width).not.toBe(disabled.getBoundingClientRect().width);
});

test('a horizontal list scrolls instead of overflowing', async () => {
	const screen = await render(TabsTestHost, { tabSizing: 'equal' });
	const list = screen.getByRole('tablist').element() as HTMLElement;

	list.style.width = '120px';
	await expect.poll(() => list.scrollWidth > list.clientWidth).toBe(true);
	expect(getComputedStyle(list).overflowX).toBe('auto');
	expect(screen.getByTestId('tabs').element().getBoundingClientRect().width).toBeGreaterThan(120);
});

test('the indicator covers the selected tab and follows the selection', async () => {
	const screen = await render(TabsTestHost);
	const indicator = document.querySelector<HTMLElement>('[data-ui-tabs-indicator]')!;
	const activity = screen.getByRole('tab', { name: 'Activity' });

	await expect.poll(() => indicator.hidden).toBe(false);
	await expect.poll(() => px(indicator, 'width')).toBeGreaterThan(0);

	await activity.click();
	const target = activity.element().getBoundingClientRect();
	await expect.poll(() => indicator.getBoundingClientRect().left).toBeCloseTo(target.left, 0);
	expect(indicator.getBoundingClientRect().width).toBeCloseTo(target.width, 0);
	expect(indicator.getBoundingClientRect().height).toBeCloseTo(target.height, 0);
	expect(getComputedStyle(indicator).pointerEvents).toBe('none');
	expect(getComputedStyle(indicator).position).toBe('absolute');
});

test('the indicator follows a selected tab that resizes or moves', async () => {
	const screen = await render(TabsTestHost, { initialValue: 'settings' });
	const indicator = document.querySelector<HTMLElement>('[data-ui-tabs-indicator]')!;
	const settings = screen.getByRole('tab', { name: 'Settings' }).element();

	await expect.poll(() => px(indicator, 'width')).toBeGreaterThan(0);
	const before = px(indicator, 'x');

	await screen.getByRole('button', { name: 'Lengthen labels' }).click();
	await expect.poll(() => px(indicator, 'x')).toBeGreaterThan(before);
	const target = settings.getBoundingClientRect();
	expect(indicator.getBoundingClientRect().left).toBeCloseTo(target.left, 0);
	expect(indicator.getBoundingClientRect().width).toBeCloseTo(target.width, 0);
});

test('the indicator counts the list’s scroll offset and stays on its tab while it scrolls', async () => {
	const screen = await render(TabsTestHost, { initialValue: 'settings' });
	const list = screen.getByRole('tablist').element() as HTMLElement;
	const indicator = document.querySelector<HTMLElement>('[data-ui-tabs-indicator]')!;
	const settings = screen.getByRole('tab', { name: 'Settings' }).element();

	list.style.width = '120px';
	await expect.poll(() => list.scrollWidth > list.clientWidth).toBe(true);
	list.scrollLeft = 40;
	await expect
		.poll(() => indicator.getBoundingClientRect().left)
		.toBeCloseTo(settings.getBoundingClientRect().left, 0);
	expect(px(indicator, 'x')).toBeCloseTo(
		settings.getBoundingClientRect().left - list.getBoundingClientRect().left + 40,
		0
	);
});

test('no indicator is rendered unless asked for', async () => {
	await render(TabsTestHost, { indicator: false });

	expect(document.querySelector('[data-ui-tabs-indicator]')).toBeNull();
});

test('a closed panel stays hidden under a theme layer that sets display', async () => {
	const style = document.createElement('style');

	style.textContent =
		'@layer uikit-structure, theme; @layer theme { [data-ui-tabs-panel] { display: grid; } }';
	document.head.append(style);

	try {
		await render(TabsTestHost, { panelMount: 'always' });

		const [selected, ...closed] = [
			...document.querySelectorAll<HTMLElement>('[data-ui-tabs-panel]')
		];

		expect(getComputedStyle(selected!).display).toBe('grid');
		for (const panel of closed) expect(getComputedStyle(panel).display).toBe('none');
	} finally {
		style.remove();
	}
});
