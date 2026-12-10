import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import TabsTestHost from './TabsTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const tab = (screen: Screen, name: string) => screen.getByRole('tab', { name });
const names = (screen: Screen) =>
	screen
		.getByRole('tab')
		.elements()
		.map((element) => element.textContent?.trim());
const closeTarget = (screen: Screen, name: string) =>
	tab(screen, name).element().querySelector<HTMLElement>('[data-ui-tabs-close]')!;

test('a closable tab has an aria-hidden close target, not a nested control', async () => {
	const screen = await render(TabsTestHost, { closable: true });
	const overview = tab(screen, 'Overview');
	const close = closeTarget(screen, 'Overview');

	expect(close.getAttribute('aria-hidden')).toBe('true');
	expect(close.title).toBe('Close Overview');
	expect(overview.element().querySelector('button, [role="button"]')).toBeNull();
	await expect.element(overview).toHaveAttribute('data-closable');
	await expect.element(overview).toHaveAttribute('aria-keyshortcuts', 'Delete');
	// Disabled tabs are not closable in the host, so they carry no target.
	expect(closeTarget(screen, 'Disabled')).toBeNull();
	expectContract(screen.getByTestId('tabs').element(), 'tabs', { ignore: ['data-testid'] });
});

test('the close label comes from the item', async () => {
	const screen = await render(TabsTestHost, {
		closable: true,
		initialItems: [{ id: 'a', label: 'A', closeLabel: 'Drop A', detail: 'a' }]
	});

	expect(closeTarget(screen, 'A').title).toBe('Drop A');
});

test('Delete closes the selected tab and focus and selection go to the tab at its index', async () => {
	const onchange = vi.fn();
	const onclose = vi.fn();
	const screen = await render(TabsTestHost, { closable: true, onchange, onclose });

	(tab(screen, 'Overview').element() as HTMLElement).focus();
	await userEvent.keyboard('{Delete}');

	// The disabled tab at index 1 is skipped.
	await expect.element(tab(screen, 'Overview')).not.toBeInTheDocument();
	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'true');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('activity');
	expect(onchange).not.toHaveBeenCalled();
	expect(onclose).toHaveBeenCalledWith(
		expect.objectContaining({
			value: 'overview',
			source: 'keyboard',
			item: expect.objectContaining({ id: 'overview' }),
			beforeItem: undefined,
			afterItem: expect.objectContaining({ id: 'disabled' }),
			tab: expect.any(HTMLButtonElement),
			defaultPrevented: false
		})
	);
});

test('closing the last tab focuses the new last tab', async () => {
	const screen = await render(TabsTestHost, { closable: true, initialValue: 'settings' });

	(tab(screen, 'Settings').element() as HTMLElement).focus();
	await userEvent.keyboard('{Delete}');

	await expect.element(tab(screen, 'Activity')).toHaveFocus();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('activity');
});

test('a pointer close of an unselected tab moves focus without moving the selection', async () => {
	const onclose = vi.fn();
	const screen = await render(TabsTestHost, { closable: true, activation: 'manual', onclose });

	closeTarget(screen, 'Activity').click();

	await expect.element(tab(screen, 'Activity')).not.toBeInTheDocument();
	await expect.element(tab(screen, 'Settings')).toHaveFocus();
	await expect.element(tab(screen, 'Overview')).toHaveAttribute('aria-selected', 'true');
	expect(onclose).toHaveBeenCalledWith(expect.objectContaining({ source: 'pointer' }));
});

test('a keyboard close leaves focus alone when it was not in the closed tab', async () => {
	const screen = await render(TabsTestHost, { closable: true, activation: 'manual' });
	const overview = tab(screen, 'Overview').element() as HTMLElement;
	const settings = tab(screen, 'Settings').element();

	overview.focus();
	settings.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));

	await expect.element(tab(screen, 'Settings')).not.toBeInTheDocument();
	await expect.element(tab(screen, 'Overview')).toHaveFocus();
});

test('pressing the close target keeps focus and selection off the tab', async () => {
	const screen = await render(TabsTestHost, { closable: true, activation: 'manual' });
	const press = new PointerEvent('pointerdown', { bubbles: true, cancelable: true });

	closeTarget(screen, 'Activity').dispatchEvent(press);

	expect(press.defaultPrevented).toBe(true);
	await expect.element(tab(screen, 'Activity')).toHaveAttribute('aria-selected', 'false');
});

test('onclose can cancel a close, which then changes nothing', async () => {
	const onclose = vi.fn();
	const screen = await render(TabsTestHost, { closable: true, cancelClose: true, onclose });
	const overview = tab(screen, 'Overview');

	(overview.element() as HTMLElement).focus();
	await userEvent.keyboard('{Delete}');
	closeTarget(screen, 'Overview').click();

	expect(onclose).toHaveBeenCalledTimes(2);
	expect(names(screen)).toEqual(['Overview', 'Disabled', 'Activity', 'Settings']);
	await expect.element(overview).toHaveFocus();
	await expect.element(overview).toHaveAttribute('aria-selected', 'true');
});

test('Delete does nothing on a tab that is not closable', async () => {
	const onclose = vi.fn();
	const screen = await render(TabsTestHost, { onclose });

	(tab(screen, 'Overview').element() as HTMLElement).focus();
	await userEvent.keyboard('{Delete}');

	expect(onclose).not.toHaveBeenCalled();
	await expect.element(tab(screen, 'Overview')).not.toHaveAttribute('aria-keyshortcuts');
});
