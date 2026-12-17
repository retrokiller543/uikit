import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { activeName, key as press } from '../../test/command-palette-fixtures.js';
import CommandPaletteTestHost from './CommandPaletteTestHost.svelte';

async function open(props: Record<string, unknown> = {}) {
	const screen = await render(CommandPaletteTestHost, props);

	await screen.getByRole('button', { name: 'Open palette' }).click();

	return screen;
}

const field = () => document.querySelector('[role="combobox"]') as HTMLInputElement;

test('arrows wrap over the enabled commands and skip the disabled one, which stays announced', async () => {
	const screen = await open();

	expect(activeName()).toBe('Search transactions');
	press(field(), 'ArrowDown');
	expect(activeName()).toBe('Open settings');
	press(field(), 'ArrowDown');
	press(field(), 'ArrowDown');
	expect(activeName()).toBe('Switch theme');
	press(field(), 'ArrowDown');
	expect(activeName()).toBe('Search transactions');
	press(field(), 'ArrowUp');
	expect(activeName()).toBe('Switch theme');
	await expect
		.element(screen.getByRole('option', { name: 'Export report' }))
		.toHaveAttribute('aria-disabled', 'true');
});

test('Home and End go to the first and last enabled commands', async () => {
	await open();

	press(field(), 'End');
	expect(activeName()).toBe('Switch theme');
	press(field(), 'Home');
	expect(activeName()).toBe('Search transactions');
});

test('the arrow keys have their default prevented, so the caret stays', async () => {
	await open();

	const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });

	field().dispatchEvent(event);
	expect(event.defaultPrevented).toBe(true);
});

test('modified keys keep their native text editing and run nothing', async () => {
	const onselect = vi.fn();

	await open({ onselect });

	const shiftHome = new KeyboardEvent('keydown', {
		key: 'Home',
		shiftKey: true,
		bubbles: true,
		cancelable: true
	});
	const ctrlEnter = new KeyboardEvent('keydown', {
		key: 'Enter',
		ctrlKey: true,
		bubbles: true,
		cancelable: true
	});

	field().dispatchEvent(shiftHome);
	field().dispatchEvent(ctrlEnter);
	expect(shiftHome.defaultPrevented).toBe(false);
	expect(ctrlEnter.defaultPrevented).toBe(false);
	expect(onselect).not.toHaveBeenCalled();
});

test('Enter runs the active command with the keyboard source and closes', async () => {
	const onselect = vi.fn();
	const screen = await open({ onselect });

	press(field(), 'ArrowDown');
	press(field(), 'Enter');
	expect(onselect).toHaveBeenCalledOnce();
	expect(onselect).toHaveBeenCalledWith(
		expect.objectContaining({
			item: expect.objectContaining({ id: 'settings' }),
			source: 'keyboard',
			preventDefault: expect.any(Function)
		})
	);
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('a click runs the command with the pointer source', async () => {
	const onselect = vi.fn();
	const screen = await open({ onselect });

	await screen.getByRole('option', { name: 'Switch theme' }).click();
	expect(onselect).toHaveBeenCalledWith(
		expect.objectContaining({ item: expect.objectContaining({ id: 'theme' }), source: 'pointer' })
	);
	await expect.element(screen.getByTestId('chosen')).toHaveTextContent('theme:pointer');
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
});

test('preventDefault keeps the palette open', async () => {
	const onselect = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
	const screen = await open({ onselect });

	press(field(), 'Enter');
	expect(onselect).toHaveBeenCalledOnce();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('open');
	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('a disabled command is never run, by key or click', async () => {
	const onselect = vi.fn();
	const screen = await open({ onselect });

	await screen.getByRole('combobox').fill('export');
	press(field(), 'Enter');
	await screen.getByRole('option', { name: 'Export report' }).click({ force: true });
	expect(onselect).not.toHaveBeenCalled();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('open');
});

test('Enter with nothing active does nothing', async () => {
	const onselect = vi.fn();
	const screen = await open({ onselect });

	await screen.getByRole('combobox').fill('zzz');
	press(field(), 'Enter');
	expect(onselect).not.toHaveBeenCalled();
});

test('Escape closes and returns focus to the trigger', async () => {
	const screen = await open();
	const trigger = screen.getByRole('button', { name: 'Open palette' });

	await expect.element(screen.getByRole('combobox')).toHaveFocus();
	await userEvent.keyboard('{Escape}');
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test('keys during IME composition run nothing', async () => {
	const onselect = vi.fn();

	await open({ onselect });
	press(field(), 'ArrowDown', { isComposing: true });
	press(field(), 'ArrowDown', { keyCode: 229 });
	expect(activeName()).toBe('Search transactions');
	press(field(), 'Enter', { isComposing: true });
	press(field(), 'Enter', { keyCode: 229 });
	expect(onselect).not.toHaveBeenCalled();
});

test('moving the pointer over a command makes it active, but not a disabled one', async () => {
	const screen = await open();

	await screen.getByRole('option', { name: 'Open accounts' }).hover();
	expect(activeName()).toBe('Open accounts');
	await screen.getByRole('option', { name: 'Export report' }).hover({ force: true });
	expect(activeName()).toBe('Open accounts');
});

test('the active command scrolls into view inside a capped list', async () => {
	const items = Array.from({ length: 30 }, (_, index) => ({
		id: `c${index}`,
		label: `Command ${index}`
	}));

	await open({ items });

	const list = document.querySelector('[role="listbox"]') as HTMLElement;

	list.style.maxBlockSize = '6rem';
	expect(list.scrollTop).toBe(0);
	press(field(), 'End');
	await expect.poll(() => list.scrollTop).toBeGreaterThan(0);

	const option = document.getElementById(field().getAttribute('aria-activedescendant')!)!;
	const box = option.getBoundingClientRect();
	const frame = list.getBoundingClientRect();

	expect(box.bottom).toBeLessThanOrEqual(frame.bottom + 1);
	expect(box.top).toBeGreaterThanOrEqual(frame.top - 1);
});
