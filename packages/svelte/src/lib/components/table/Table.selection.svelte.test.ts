import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountCollection,
	accounts,
	cleanupCollections
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import { localSource } from '../../collection/sources.js';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import TableSelectionHost from './TableSelectionHost.svelte';

afterEach(cleanupCollections);

const ignore = ['data-testid'];
const more = [1, 2, 3, 4, 5].map((id) => ({
	id,
	name: `Account ${id}`,
	balance: id,
	active: true
}));

type Screen = Awaited<ReturnType<typeof render>>;

const row = (screen: Screen, name: string) =>
	screen.getByRole('checkbox', { name: new RegExp(`^Select row ${name}$`) });
const all = (screen: Screen) => screen.getByRole('checkbox', { name: 'Select all rows' });
const bound = (screen: Screen) => screen.getByTestId('bound');

test('selection is off by default', async () => {
	const screen = await render(TableSelectionHost, { selection: false });

	expect(screen.getByRole('checkbox').elements()).toHaveLength(0);
	expect(screen.getByRole('table').element().querySelectorAll('thead th')).toHaveLength(2);
});

describe('items mode', () => {
	test('a click selects the row, binds the set and marks the row', async () => {
		const onselectionchange = vi.fn();
		const screen = await render(TableSelectionHost, { show: true, onselectionchange });
		const table = screen.getByRole('table').element();

		await row(screen, '2').click();

		await expect.element(row(screen, '2')).toBeChecked();
		await expect.element(bound(screen)).toHaveTextContent('2');
		expect(table.querySelector('[data-key="2"]')).toHaveAttribute('data-selected');
		expect(table.querySelector('[data-key="1"]')).not.toHaveAttribute('data-selected');
		expect(onselectionchange.mock.calls[0][1]).toEqual({ reason: 'row', key: 2 });
		expect([...onselectionchange.mock.calls[0][0]]).toEqual([2]);
		expectContract(table, 'table', { ignore });
		await row(screen, '2').click();
		await expect.element(row(screen, '2')).not.toBeChecked();
		await expect.element(bound(screen)).toHaveTextContent('');
	});

	test('the bound set is shown, and select-all is tri-state', async () => {
		const screen = await render(TableSelectionHost, { selected: new Set([1]), show: true });

		await expect.element(row(screen, '1')).toBeChecked();
		expect(all(screen).element()).toHaveProperty('indeterminate', true);
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('1,2,3');
		expect(all(screen).element()).toHaveProperty('checked', true);
		expect(all(screen).element()).toHaveProperty('indeterminate', false);
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('');
		expect(all(screen).element()).toHaveProperty('checked', false);
	});

	test('Shift+click and Shift+Space select the range from the last row', async () => {
		const screen = await render(TableSelectionHost, { items: more, show: true });

		await row(screen, '2').click();
		await row(screen, '4').click({ modifiers: ['Shift'] });
		await expect.element(bound(screen)).toHaveTextContent('2,3,4');
		await row(screen, '5').click();
		(row(screen, '1').element() as HTMLElement).focus();
		await userEvent.keyboard('{Shift>} {/Shift}');
		await expect.element(bound(screen)).toHaveTextContent('1,2,3,4,5');
	});

	test('a row that is not selectable is named with its reason and stays through select-all', async () => {
		const screen = await render(TableSelectionHost, {
			selected: new Set([2]),
			show: true,
			selectable: (account) => (account.id === 2 ? 'Locked' : account.id === 3 ? false : true)
		});
		const locked = screen.getByRole('checkbox', { name: 'Row 2 cannot be selected: Locked' });
		const plain = screen.getByRole('checkbox', { name: 'Select row 3' });
		const table = screen.getByRole('table').element();

		await expect.element(locked).toBeDisabled();
		await expect.element(locked).toBeChecked();
		await expect.element(plain).toBeDisabled();
		expect(table.querySelector('[data-key="2"]')).toHaveAttribute('data-unavailable');
		expect(table.querySelector('[data-key="1"]')).not.toHaveAttribute('data-unavailable');
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('1,2');
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('2');
		expectContract(table, 'table', { ignore });
	});

	test('select-all is disabled when no row can be selected', async () => {
		const screen = await render(TableSelectionHost, { selectable: () => false });

		await expect.element(all(screen)).toBeDisabled();
	});

	test('the labels are merged over the defaults', async () => {
		const screen = await render(TableSelectionHost, {
			rowLabel: (account) => account.name,
			labels: { selectAll: 'Alla', selectRow: (name) => `Välj ${name}` }
		});

		await expect.element(screen.getByRole('checkbox', { name: 'Alla' })).toBeVisible();
		await expect.element(screen.getByRole('checkbox', { name: 'Välj Travel' })).toBeVisible();
	});

	test('the empty row spans the checkbox column too', async () => {
		const screen = await render(TableSelectionHost, { items: [] });
		const cell = screen.getByText('No results').element().closest('td');

		expect(cell).toHaveAttribute('colspan', '3');
		expectContract(screen.getByRole('table').element(), 'table', { ignore });
	});
});

describe('collection mode', () => {
	function setup(onchange?: (next: ReadonlySet<CollectionKey>) => void) {
		return accountCollection(
			localSource(() => more),
			{ selection: { onchange } }
		);
	}

	test('select-all takes the shown page and keeps the keys of other pages', async () => {
		const collection = setup();
		const screen = await render(TableSelectionHost, { collection });

		await all(screen).click();
		expect([...collection.selection!.keys]).toEqual([1, 2]);
		collection.query.page = 2;
		await expect.element(row(screen, '3')).not.toBeChecked();
		expect(all(screen).element()).toHaveProperty('checked', false);
		await row(screen, '3').click();
		expect([...collection.selection!.keys]).toEqual([1, 2, 3]);
		collection.query.page = 1;
		await expect.element(row(screen, '1')).toBeChecked();
	});

	test('a rejecting controlled app leaves the checkbox as the selection is', async () => {
		const collection = accountCollection(
			localSource(() => more),
			{ selection: { value: () => new Set<CollectionKey>(), onchange: () => {} } }
		);
		const screen = await render(TableSelectionHost, { collection });

		await row(screen, '1').click();
		await expect.element(row(screen, '1')).not.toBeChecked();
	});

	test('selection on a collection without the option throws a clear error', async () => {
		const collection = accountCollection(localSource(() => accounts));
		const screen = await render(TableSelectionHost, { collection });

		const error = screen.getByTestId('error').element();

		expect(error.textContent).toContain('created without the `selection` option');
	});
});

describe('with row activation', () => {
	test('a click on a checkbox does not activate the row', async () => {
		const onrowactivate = vi.fn();
		const screen = await render(TableSelectionHost, { onrowactivate });

		await row(screen, '1').click();
		await all(screen).click();
		expect(onrowactivate).not.toHaveBeenCalled();
		screen
			.getByRole('table')
			.element()
			.querySelector<HTMLElement>('[data-key="1"] td:last-child')!
			.click();
		expect(onrowactivate).toHaveBeenCalledTimes(1);
	});

	test('a click on a checkbox cell, also of an unavailable row, does not activate it', async () => {
		const onrowactivate = vi.fn();
		const screen = await render(TableSelectionHost, {
			onrowactivate,
			selectable: (account) => (account.id === 2 ? 'Locked' : true)
		});
		const table = screen.getByRole('table').element();

		table.querySelector<HTMLElement>('[data-key="1"] [data-ui-table-select]')!.click();
		table.querySelector<HTMLElement>('[data-key="2"] [data-ui-table-select]')!.click();
		expect(onrowactivate).not.toHaveBeenCalled();
	});
});
