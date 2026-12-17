import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import TabsTestHost from './TabsTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const tab = (screen: Screen, name: string) => screen.getByRole('tab', { name });

async function focusOverview(screen: Screen) {
	(tab(screen, 'Overview').element() as HTMLElement).focus();
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
}

test('automatic activation selects the tab the arrow keys focus, skipping disabled ones', async () => {
	const onchange = vi.fn();
	const screen = await render(TabsTestHost, { onchange });

	await focusOverview(screen);
	await userEvent.keyboard('{ArrowRight}');

	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'true');
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('tabindex', '0');
	await expect.element(tab(screen, 'Overview')).toHaveAttribute('tabindex', '-1');
	await expect.element(screen.getByRole('tabpanel', { name: 'Activity' })).toBeVisible();
	expect(onchange).toHaveBeenCalledWith(
		expect.objectContaining({ value: 'activity', previousValue: 'overview', source: 'keyboard' })
	);
});

test('arrow keys wrap, and Home and End reach the enabled ends', async () => {
	const screen = await render(TabsTestHost);

	await focusOverview(screen);
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(tab(screen, 'Settings')).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
	await userEvent.keyboard('{End}');
	await expect.element(tab(screen, 'Settings')).toHaveFocus();
	await userEvent.keyboard('{Home}');
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
});

test('manual activation moves focus without selecting until Enter or Space', async () => {
	const onchange = vi.fn();
	const screen = await render(TabsTestHost, { activation: 'manual', onchange });

	await focusOverview(screen);
	await userEvent.keyboard('{ArrowRight}');

	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await expect.element(tab(screen, 'Overview')).toHaveAttribute('aria-selected', 'true');
	await expect.element(tab(screen, 'Overview')).toHaveAttribute('tabindex', '0');
	expect(onchange).not.toHaveBeenCalled();

	await userEvent.keyboard('{Enter}');
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'true');
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: 'activity', source: 'keyboard' })
	);

	await userEvent.keyboard('{ArrowRight} ');
	await expect.element(tab(screen, 'Settings')).toHaveAttribute('aria-selected', 'true');
	expect(onchange).toHaveBeenCalledTimes(2);
});

test('manual activation selects on click', async () => {
	const onchange = vi.fn();
	const screen = await render(TabsTestHost, { activation: 'manual', onchange });

	await tab(screen, 'Settings').click();
	await expect.element(tab(screen, 'Settings')).toHaveAttribute('aria-selected', 'true');
	expect(onchange).toHaveBeenCalledWith(expect.objectContaining({ source: 'pointer' }));
});

test('vertical orientation uses ArrowUp and ArrowDown', async () => {
	const screen = await render(TabsTestHost, { orientation: 'vertical' });

	await expect.element(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
	await expect.element(screen.getByTestId('tabs')).toHaveAttribute('data-orientation', 'vertical');
	await focusOverview(screen);
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await userEvent.keyboard('{ArrowUp}');
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
});

test('a right-to-left horizontal list swaps ArrowLeft and ArrowRight', async () => {
	const screen = await render(TabsTestHost, { dir: 'rtl' });

	await focusOverview(screen);
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
});

test('a right-to-left vertical list keeps ArrowUp and ArrowDown', async () => {
	const screen = await render(TabsTestHost, { dir: 'rtl', orientation: 'vertical' });

	await focusOverview(screen);
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
});

test('arrow keys with Alt, Ctrl or Meta are left to the browser', async () => {
	const screen = await render(TabsTestHost);

	await focusOverview(screen);
	for (const modifier of ['Alt', 'Control', 'Meta']) {
		await userEvent.keyboard(`{${modifier}>}{ArrowRight}{/${modifier}}`);
		await expect.element(tab(screen, 'Overview')).toHaveFocus();
	}
});

test('focus from a script selects with the focus source', async () => {
	const onchange = vi.fn();
	const screen = await render(TabsTestHost, { onchange });

	(tab(screen, 'Settings').element() as HTMLElement).focus();
	await expect.element(tab(screen, 'Settings')).toHaveAttribute('aria-selected', 'true');
	expect(onchange).toHaveBeenCalledWith(expect.objectContaining({ source: 'focus' }));
});

test('Tab leaves the list from the selected tab to the panel', async () => {
	const screen = await render(TabsTestHost, { initialValue: 'activity' });

	(tab(screen, 'Activity').element() as HTMLElement).focus();
	await userEvent.keyboard('{Tab}');
	await expect.element(screen.getByRole('tabpanel', { name: 'Activity' })).toHaveFocus();
});

test('arrows from a focused tab that became disabled go to its neighbours', async () => {
	const screen = await render(TabsTestHost, { activation: 'manual' });
	// A disabled tab gets no key from the browser, so the key is dispatched to it.
	const press = (name: string, key: string) =>
		tab(screen, name)
			.element()
			.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

	await focusOverview(screen);
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await screen.rerender({ activation: 'manual', disabledId: 'activity' });
	press('Activity', 'ArrowRight');
	await expect.element(tab(screen, 'Settings')).toHaveFocus();
	await screen.rerender({ activation: 'manual', disabledId: 'settings' });
	press('Settings', 'ArrowLeft');
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
});
