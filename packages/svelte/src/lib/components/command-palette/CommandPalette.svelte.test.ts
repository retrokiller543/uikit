import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { activeName, optionNames } from '../../test/command-palette-fixtures.js';
import { press } from '../../test/press.js';
import { expectContract } from '../../test/contract.js';
import CommandPaletteTestHost from './CommandPaletteTestHost.svelte';

const ignore = ['data-testid'];

async function open(props: Record<string, unknown> = {}) {
	const screen = await render(CommandPaletteTestHost, props);

	await screen.getByRole('button', { name: 'Open palette' }).click();

	return screen;
}

test('opens a named modal with a combobox pointing at a listbox, within its contract', async () => {
	const screen = await open();
	const dialog = screen.getByRole('dialog', { name: 'Command palette' });
	const input = screen.getByRole('combobox', { name: 'Search commands' });
	const list = screen.getByRole('listbox', { name: 'Commands' });

	await expect.element(dialog).toBeVisible();
	await expect.element(dialog).toHaveClass('custom', { exact: true });
	expect((dialog.element() as HTMLDialogElement).matches(':modal')).toBe(true);
	await expect.element(input).toHaveFocus();
	await expect.element(input).toHaveAttribute('aria-expanded', 'true');
	await expect.element(input).toHaveAttribute('aria-controls', list.element().id);
	await expect.element(input).toHaveAttribute('placeholder', 'Type a command or search');
	expectContract(dialog.element(), 'command-palette', { ignore });
});

test('lists ungrouped commands first, then each group under its heading', async () => {
	const screen = await open();
	const groups = screen.getByRole('group').all();

	expect(optionNames()).toEqual([
		'Search transactions',
		'Export report',
		'Open settings',
		'Open accounts',
		'Switch theme'
	]);
	expect(
		groups.map((group) => [
			group.element().querySelector('[data-ui-command-palette-heading]')?.textContent,
			group.element().querySelectorAll('[role="option"]').length
		])
	).toEqual([
		['Go to', 2],
		['View', 1]
	]);
	await expect.element(screen.getByRole('group', { name: 'Go to' })).toBeVisible();
	await expect.element(screen.getByRole('group', { name: 'View' })).toBeVisible();
	await expect.element(screen.getByRole('option', { name: 'Search transactions' })).toBeVisible();
	expect(document.querySelectorAll('[role="listbox"] > [role="option"]')).toHaveLength(2);
});

test('orders groups by first appearance even when commands interleave', async () => {
	await open({
		items: [
			{ id: 'a', label: 'A', group: 'Second' },
			{ id: 'b', label: 'B', group: 'First' },
			{ id: 'c', label: 'C', group: 'Second' },
			{ id: 'd', label: 'D' }
		]
	});

	expect(optionNames()).toEqual(['D', 'A', 'C', 'B']);
});

test('filters by label and keywords, ignoring case', async () => {
	const screen = await open();
	const input = screen.getByRole('combobox');

	await input.fill('SETTINGS');
	expect(optionNames()).toEqual(['Open settings']);
	await input.fill('find');
	expect(optionNames()).toEqual(['Search transactions']);
	await input.fill('open');
	expect(optionNames()).toEqual(['Open settings', 'Open accounts']);
	await expect.element(screen.getByRole('group', { name: 'View' })).not.toBeInTheDocument();
});

test('a custom filter replaces the default match', async () => {
	const screen = await open({
		filter: (all: { id: string; label: string }[], query: string) =>
			all.filter((entry) => entry.id.startsWith(query))
	});

	await screen.getByRole('combobox').fill('ex');
	expect(optionNames()).toEqual(['Export report']);
});

test('the first enabled match is active on open and whenever the query changes', async () => {
	const screen = await open();
	const input = screen.getByRole('combobox');

	expect(activeName()).toBe('Search transactions');
	await input.fill('open');
	expect(activeName()).toBe('Open settings');
	await input.fill('export');
	expect(activeName()).toBeUndefined();
	await expect.element(input).not.toHaveAttribute('aria-activedescendant');
});

test('option ids come from position and stay when filtering, whatever the item ids are', async () => {
	const screen = await open();
	const ids = screen
		.getByRole('option')
		.all()
		.map((option) => option.element().id);

	await screen.getByRole('combobox').fill('theme');

	const [theme] = screen.getByRole('option').all();

	expect(new Set(ids).size).toBe(ids.length);
	expect(ids.some((id) => id.includes('theme'))).toBe(false);
	expect(theme.element().id).toBe(ids[4]);
});

test('an outside change of query shows in the field and filters', async () => {
	const screen = await open();
	const input = screen.getByRole('combobox');

	await input.fill('open');
	press(screen, 'Set query');
	await expect.element(input).toHaveValue('theme');
	expect(optionNames()).toEqual(['Switch theme']);
});

test('keeps the query when closed and opened again', async () => {
	const screen = await open();

	await screen.getByRole('combobox').fill('open');
	(screen.getByRole('dialog').element() as HTMLDialogElement).close();
	await expect.element(screen.getByTestId('open')).toHaveTextContent('closed');
	await screen.getByRole('button', { name: 'Open palette' }).click();
	await expect.element(screen.getByRole('combobox')).toHaveValue('open');
	expect(activeName()).toBe('Open settings');
});

test('the item snippet replaces the label and receives the state', async () => {
	await open({ withItem: true });

	const first = document.querySelector('[data-custom="search"]');

	expect(first?.textContent).toBe('Search transactions (active)');
	expect(document.querySelector('[data-custom="settings"]')?.textContent).toBe('Open settings');
	expect(document.querySelector('[data-ui-command-palette-label]')).toBeNull();
});

test('shows a command shortcut, hidden from assistive technology', async () => {
	await open();

	const shortcut = document.querySelector('[data-ui-command-palette-shortcut]');

	expect(shortcut?.textContent).toBe('S');
	expect(shortcut?.getAttribute('aria-hidden')).toBe('true');
});
