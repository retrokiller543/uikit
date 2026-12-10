import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import MenuTestHost from './MenuTestHost.svelte';

afterEach(() => {
	document.querySelectorAll('[data-ui-floating-layer]').forEach((element) => element.remove());
});

const open = async (screen: Awaited<ReturnType<typeof render>>) =>
	screen.getByRole('button', { name: 'Account actions' }).click();

test('registers a menu button and renders grouped items in a menu named by the trigger', async () => {
	const screen = await render(MenuTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(trigger).toHaveAttribute('aria-haspopup', 'menu');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(trigger.element()).not.toHaveAttribute('aria-controls');

	await trigger.click();

	const menu = screen.getByRole('menu', { name: 'Account actions' });
	await expect.element(menu).toBeVisible();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(trigger).toHaveAttribute('aria-controls', menu.element().id);
	await expect.element(screen.getByRole('group', { name: 'Account' })).toBeInTheDocument();
	await expect.element(screen.getByRole('separator')).toBeInTheDocument();
	await expect.element(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
	expect(
		screen
			.getByRole('menuitem')
			.elements()
			.map((item) => item.textContent?.trim())
	).toEqual(['Rename', 'Duplicate', 'Archive', 'Delete']);
	expect(menu.element()).toHaveAttribute('data-ui-floating-layer');
	expect(menu.element()).toHaveAttribute('data-kind', 'menu');
	expect(menu.element()).toHaveAttribute('popover', 'auto');
	// Rendered in place, right after the trigger.
	expect(trigger.element().nextElementSibling).toBe(menu.element());
});

test('keeps to its contract and sends class and attributes to the menu', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	const menu = screen.getByRole('menu');

	expectContract(menu.element(), 'menu', {
		// The layer's own markup and state, shared by every floating component.
		with: ['floating'],
		ignore: ['data-testid']
	});
	await expect.element(menu).toHaveClass('custom-menu');
	await expect.element(menu).toHaveAttribute('data-testid', 'menu');
	await expect
		.element(screen.getByRole('menuitem', { name: 'Delete' }))
		.toHaveAttribute('data-variant', 'danger');
	await expect
		.element(screen.getByRole('menuitem', { name: 'Duplicate' }))
		.toHaveAttribute('data-disabled');
});

test.each([
	['Enter', 'Rename'],
	['Space', 'Rename'],
	['ArrowDown', 'Rename'],
	['ArrowUp', 'Delete']
])('opens from the trigger with %s and focuses %s', async (key, name) => {
	const screen = await render(MenuTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' }).element() as HTMLElement;

	trigger.focus();
	await userEvent.keyboard(key === 'Space' ? ' ' : `{${key}}`);
	await expect.element(screen.getByRole('menuitem', { name })).toHaveFocus();
});

test('wraps the arrow keys, supports Home and End, and rolls the tab stop', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	const rename = screen.getByRole('menuitem', { name: 'Rename' });
	const duplicate = screen.getByRole('menuitem', { name: 'Duplicate' });
	const remove = screen.getByRole('menuitem', { name: 'Delete' });

	await userEvent.keyboard('{ArrowUp}');
	await expect.element(remove).toHaveFocus();
	await expect.element(remove).toHaveAttribute('tabindex', '0');
	await expect.element(rename).toHaveAttribute('tabindex', '-1');
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(rename).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(duplicate).toHaveFocus();
	await userEvent.keyboard('{End}');
	await expect.element(remove).toHaveFocus();
	await userEvent.keyboard('{Home}');
	await expect.element(rename).toHaveFocus();
});

test('typeahead matches labels and keywords, and one letter cycles', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	await userEvent.keyboard('d');
	await expect.element(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
	await userEvent.keyboard('d');
	await expect.element(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
	await userEvent.keyboard('d');
	await expect.element(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
	// The search window ends 500 ms after the last key.
	await new Promise((resolve) => setTimeout(resolve, 600));
	await userEvent.keyboard('st');
	await expect.element(screen.getByRole('menuitem', { name: 'Archive' })).toHaveFocus();
});

test('selecting an item reports it, closes the menu and returns focus to the trigger', async () => {
	const onselect = vi.fn();
	const onopenchange = vi.fn();
	const screen = await render(MenuTestHost, { onselect, onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await screen.getByRole('menuitem', { name: 'Archive' }).click();

	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
	await expect.element(screen.getByTestId('menu-state')).toHaveTextContent('closed');
	expect(onselect).toHaveBeenCalledTimes(1);
	expect(onselect.mock.calls[0][0]).toMatchObject({
		item: { value: 'archive' },
		source: 'pointer',
		defaultPrevented: false
	});
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: false, source: 'select' })
	);
});

test('activates the focused item from the keyboard', async () => {
	const onselect = vi.fn();
	const screen = await render(MenuTestHost, { onselect });

	await open(screen);
	await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

	expect(onselect.mock.calls[0][0]).toMatchObject({ item: { value: 'archive' } });
	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
});

test('preventDefault and closeOnSelect={false} keep the menu open', async () => {
	const prevented = await render(MenuTestHost, { preventArchive: true });

	await open(prevented);
	await prevented.getByRole('menuitem', { name: 'Archive' }).click();
	await expect.element(prevented.getByRole('menu')).toBeVisible();
	await prevented.getByRole('menuitem', { name: 'Rename' }).click();
	await expect.element(prevented.getByRole('menu')).not.toBeInTheDocument();
	await prevented.unmount();

	const kept = await render(MenuTestHost, { closeOnSelect: false });

	await open(kept);
	await kept.getByRole('menuitem', { name: 'Delete' }).click();
	await expect.element(kept.getByRole('menu')).toBeVisible();
});

test('disabled items are focusable but inert', async () => {
	const onselect = vi.fn();
	const screen = await render(MenuTestHost, { onselect });

	await open(screen);
	const duplicate = screen.getByRole('menuitem', { name: 'Duplicate' });

	await userEvent.keyboard('{ArrowDown}');
	await expect.element(duplicate).toHaveFocus();
	await expect.element(duplicate).toHaveAttribute('aria-disabled', 'true');
	await userEvent.keyboard('{Enter}');
	duplicate.element().dispatchEvent(new MouseEvent('click', { bubbles: true }));

	expect(onselect).not.toHaveBeenCalled();
	await expect.element(screen.getByRole('menu')).toBeVisible();
});

test('hovering an item moves focus to it', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	await screen.getByRole('menuitem', { name: 'Delete' }).hover();
	await expect.element(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
	await expect
		.element(screen.getByRole('menuitem', { name: 'Delete' }))
		.toHaveAttribute('data-active');
});

test('Escape closes the menu and returns focus to the trigger', async () => {
	const onopenchange = vi.fn();
	const screen = await render(MenuTestHost, { onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: false, source: 'escape' })
	);
});

test('Tab closes the menu and moves on from the trigger', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	await userEvent.keyboard('{Tab}');

	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	expect(document.activeElement).not.toBe(document.body);
	expect(document.activeElement?.textContent).not.toBe('Account actions');
});

test('a press outside closes it without taking focus back', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	await screen.getByTestId('outside').click();

	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('outside')).toHaveFocus();
});

test('toggles from the trigger', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	await open(screen);
	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
});

test('Escape closes only the menu inside a modal dialog', async () => {
	const screen = await render(MenuTestHost, { inDialog: true });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	const menu = screen.getByRole('menu');

	await expect.element(menu).toBeVisible();
	expect(menu.element().closest('dialog')).not.toBeNull();
	await expect.element(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
	expect(document.querySelector('dialog')?.open).toBe(true);
	await expect.element(screen.getByTestId('dialog-state')).toHaveTextContent('open');

	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByTestId('dialog-state')).toHaveTextContent('closed');
});

test('does not open while disabled', async () => {
	const screen = await render(MenuTestHost, { disabled: true });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	(trigger.element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(document.querySelector('[role="menu"]')).toBeNull();
});

test('closes when it becomes disabled while open', async () => {
	const screen = await render(MenuTestHost, { initialOpen: true });

	await expect.element(screen.getByRole('menu')).toBeVisible();
	await screen.rerender({ initialOpen: true, disabled: true });
	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(screen.getByTestId('menu-state')).toHaveTextContent('closed');
});

test('mounts with a bound undefined open and follows external changes', async () => {
	const screen = await render(MenuTestHost, { initialOpen: undefined });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	await screen.getByRole('button', { name: 'Open externally' }).click();
	await expect.element(screen.getByRole('menu')).toBeVisible();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(screen.getByTestId('menu-state')).toHaveTextContent('open');
});

test('closing from outside returns focus to the trigger', async () => {
	const screen = await render(MenuTestHost, { initialOpen: true });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
	await screen.rerender({ initialOpen: true, disabled: true });
	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test('the parent closing it returns focus to the trigger', async () => {
	const screen = await render(MenuTestHost, { initialOpen: true });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
	await screen.rerender({ initialOpen: true, forceClosed: true });
	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test('losing the focused item keeps focus in the menu, and losing every item closes it', async () => {
	const screen = await render(MenuTestHost, { initialOpen: true });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
	await screen.rerender({ initialOpen: true, withoutRename: true });
	await expect.element(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();

	await screen.rerender({ initialOpen: true, empty: true });
	await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test('a longer search stays on the active item when it still matches', async () => {
	const screen = await render(MenuTestHost, { save: true });

	await open(screen);
	await expect.element(screen.getByRole('menuitem', { name: 'Save', exact: true })).toHaveFocus();
	await userEvent.keyboard('s');
	await expect.element(screen.getByRole('menuitem', { name: 'Save as' })).toHaveFocus();
	await userEvent.keyboard('a');
	await expect.element(screen.getByRole('menuitem', { name: 'Save as' })).toHaveFocus();
});

test('pressing a group label keeps focus on the item', async () => {
	const screen = await render(MenuTestHost);

	await open(screen);
	const label = screen.getByText('Account', { exact: true }).element();

	expect(label).toHaveAttribute('aria-hidden', 'true');
	await userEvent.click(label);
	await expect.element(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
	await expect.element(screen.getByRole('group', { name: 'Account' })).toBeInTheDocument();
});

test('hovering an item does not scroll it into view', async () => {
	const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
	const screen = await render(MenuTestHost);

	await open(screen);
	scroll.mockClear();
	await screen.getByRole('menuitem', { name: 'Delete' }).hover();
	await expect.element(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
	expect(scroll).not.toHaveBeenCalled();
	await userEvent.keyboard('{Home}');
	expect(scroll).toHaveBeenCalled();
	scroll.mockRestore();
});

test('picks up items added while the menu is open', async () => {
	const screen = await render(MenuTestHost, { initialOpen: true });

	await expect.element(screen.getByRole('menu')).toBeVisible();
	// Keep the pointer off the menu: items that move under it would take focus.
	await screen.getByRole('button', { name: 'Account actions' }).hover();
	await screen.rerender({ initialOpen: true, extra: true });
	await expect.element(screen.getByRole('menuitem', { name: 'Export' })).toBeInTheDocument();
	await userEvent.keyboard('{End}');
	await expect.element(screen.getByRole('menuitem', { name: 'Export' })).toHaveFocus();
});

test('the item snippet replaces content and sees the active state', async () => {
	const screen = await render(MenuTestHost, { custom: true });

	await open(screen);
	await expect.element(screen.getByTestId('custom-rename')).toHaveTextContent('Rename R*');
	await expect.element(screen.getByTestId('custom-delete')).toHaveTextContent('Delete');
});

test('keeps a tall menu within the viewport, scrollable, and scrolls the focused item into view', async () => {
	const screen = await render(MenuTestHost, { tall: true });

	await open(screen);
	const menu = screen.getByRole('menu').element() as HTMLElement;

	expect(menu.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
	expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);

	await expect.element(screen.getByRole('menuitem', { name: /^Item 0:/ })).toHaveFocus();
	await userEvent.keyboard('{End}');
	const last = screen.getByRole('menuitem', { name: /^Item 79:/ });
	await expect.element(last).toHaveFocus();
	expect(menu.scrollTop).toBeGreaterThan(0);
	const box = last.element().getBoundingClientRect();
	const bounds = menu.getBoundingClientRect();
	expect(box.bottom).toBeLessThanOrEqual(bounds.bottom + 1);
	expect(box.top).toBeGreaterThanOrEqual(bounds.top - 1);
});
