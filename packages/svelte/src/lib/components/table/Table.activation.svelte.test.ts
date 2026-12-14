import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { accounts, cleanupCollections } from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import TableCellHost from './TableCellHost.svelte';
import TableTestHost from './TableTestHost.svelte';

afterEach(cleanupCollections);

const ignore = ['data-testid', 'data-cell', 'data-no-row-open'];

function preventRow(id: number) {
	return (account: { id: number }) =>
		account.id === id ? { onclick: (event: MouseEvent) => event.preventDefault() } : undefined;
}

function activateButtons(table: Element): HTMLButtonElement[] {
	return [...table.querySelectorAll<HTMLButtonElement>('[data-ui-table-activate]')];
}

test('a click on plain content activates, interactive content and a prevented default do not', async () => {
	const onrowactivate = vi.fn();
	const screen = await render(TableTestHost, {
		custom: true,
		onrowactivate,
		rowAttributes: preventRow(2)
	});
	const table = screen.getByRole('table').element();
	const [first, second] = [...table.querySelectorAll<HTMLElement>('tbody tr')];

	expect(first).toHaveAttribute('data-activatable');
	expectContract(table, 'table', { ignore });
	first.querySelector<HTMLElement>('[data-cell="balance"]')?.click();
	expect(onrowactivate).toHaveBeenCalledTimes(1);
	expect(onrowactivate.mock.calls[0][0]).toBe(accounts[0]);
	expect(onrowactivate.mock.calls[0][1]).toMatchObject({ key: 1, index: 0, rowIndex: 1 });
	first
		.querySelector<HTMLElement>('a')
		?.addEventListener('click', (event) => event.preventDefault());
	first.querySelector<HTMLElement>('a')?.click();
	first.querySelector<HTMLElement>('i')?.click();
	second.querySelector<HTMLElement>('[data-cell="balance"]')?.click();
	expect(onrowactivate).toHaveBeenCalledTimes(1);
});

test('the activation button is the keyboard path and takes the row label', async () => {
	const onrowactivate = vi.fn();
	const screen = await render(TableTestHost, {
		onrowactivate,
		rowLabel: (account) => account.name,
		labels: { activateRow: (name) => `Inspect ${name}` }
	});
	const button = screen.getByRole('button', { name: 'Inspect Household' }).element();

	(button as HTMLElement).focus();
	await userEvent.keyboard('{Enter}');
	expect(onrowactivate).toHaveBeenCalledTimes(1);
	expect(onrowactivate.mock.calls[0][2].target).toBe(button);
	expectContract(screen.getByRole('table').element(), 'table', { ignore });
});

test('without rowLabel the activation button is named by the row key', async () => {
	const screen = await render(TableTestHost, { onrowactivate: vi.fn() });

	await expect.element(screen.getByRole('button', { name: 'Open row 1' })).toBeInTheDocument();
});

test('a prevented default on the row stops the activation button, and one press activates once', async () => {
	const onrowactivate = vi.fn();
	const screen = await render(TableTestHost, { onrowactivate, rowAttributes: preventRow(1) });
	const buttons = activateButtons(screen.getByRole('table').element());

	buttons[0].click();
	expect(onrowactivate).not.toHaveBeenCalled();
	buttons[1].click();
	expect(onrowactivate).toHaveBeenCalledTimes(1);
	expect(onrowactivate.mock.calls[0][2].target).toBe(buttons[1]);
});

test('a nested table activates only its own row, from its button or from its text', async () => {
	const outer = vi.fn();
	const inner = vi.fn();
	const screen = await render(TableTestHost, { onrowactivate: outer, nested: inner });
	const table = screen.getByTestId('table').element();

	table.querySelector<HTMLButtonElement>('table table [data-ui-table-activate]')?.click();
	await page.getByRole('table', { name: 'Inner' }).getByText('Household').first().click();
	expect(inner).toHaveBeenCalledTimes(2);
	expect(outer).not.toHaveBeenCalled();
});

test('a row of the outer table still activates from its own text beside a nested table', async () => {
	const outer = vi.fn();
	const screen = await render(TableTestHost, { onrowactivate: outer, nested: vi.fn() });

	await screen.getByText('Travel').first().click();
	expect(outer).toHaveBeenCalledTimes(1);
});

test('a click on a Combobox option or inside a Popover in a cell does not activate the row', async () => {
	const onrowactivate = vi.fn();
	const screen = await render(TableCellHost, { onrowactivate });

	await screen.getByRole('combobox', { name: 'Currency' }).click();
	await page.getByRole('option', { name: 'Euro' }).click();
	await screen.getByRole('button', { name: 'Details' }).click();
	await page.getByText('Panel text').click();
	expect(onrowactivate).not.toHaveBeenCalled();
	await screen.getByText('Household').click();
	expect(onrowactivate).toHaveBeenCalledTimes(1);
});

test('a button that removes itself in its own click does not activate the row', async () => {
	const onrowactivate = vi.fn();
	const screen = await render(TableCellHost, { onrowactivate });

	await screen.getByRole('button', { name: 'Edit' }).click();
	await expect.element(screen.getByRole('textbox', { name: 'New name' })).toBeInTheDocument();
	expect(onrowactivate).not.toHaveBeenCalled();
});

test('a row locked with data-no-row-open is not activatable by mouse, keyboard or context', async () => {
	const onrowactivate = vi.fn();
	const seen: boolean[] = [];
	const screen = await render(TableTestHost, {
		custom: true,
		onrowactivate,
		rowAttributes: (account) => ({ 'data-no-row-open': account.id === 1 ? '' : 'false' }),
		cellAttributes: (account, _column, context) => {
			seen[account.id] = context.activatable;

			return undefined;
		}
	});
	const table = screen.getByRole('table').element();
	const [locked, open] = [...table.querySelectorAll<HTMLElement>('tbody tr')];

	expect(locked).not.toHaveAttribute('data-activatable');
	expect(locked.querySelector('[data-ui-table-activate]')).toBeNull();
	expect(open).toHaveAttribute('data-activatable');
	expect(activateButtons(table)).toHaveLength(2);
	expect(seen[1]).toBe(false);
	expect(seen[2]).toBe(true);
	locked.querySelector<HTMLElement>('[data-cell="balance"]')?.click();
	expect(onrowactivate).not.toHaveBeenCalled();
	open.querySelector<HTMLElement>('[data-cell="balance"]')?.click();
	expect(onrowactivate).toHaveBeenCalledTimes(1);
	expect(onrowactivate.mock.calls[0][1].activatable).toBe(true);
});

test('a cell with data-no-row-open false opens the row and true does not', async () => {
	const onrowactivate = vi.fn();
	const screen = await render(TableTestHost, {
		custom: true,
		onrowactivate,
		cellAttributes: (account) => ({ 'data-no-row-open': account.id === 1 })
	});
	const table = screen.getByRole('table').element();
	const [first, second] = [...table.querySelectorAll<HTMLElement>('tbody tr')];

	first.querySelector<HTMLElement>('[data-cell="balance"]')?.click();
	expect(onrowactivate).not.toHaveBeenCalled();
	second.querySelector<HTMLElement>('[data-cell="balance"]')?.click();
	expect(onrowactivate).toHaveBeenCalledTimes(1);
});
