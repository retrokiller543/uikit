import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { cleanupCollections } from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import {
	describeSelection,
	renderSelecting,
	selectionLocators,
	type SelectionSubject
} from '../../test/selection-suite.js';
import TableSelectionHost from './TableSelectionHost.svelte';

afterEach(cleanupCollections);

const subject: SelectionSubject = {
	contract: 'table',
	ignore: ['data-testid'],
	host: TableSelectionHost,
	root: (screen) => screen.getByRole('table').element(),
	names: {
		all: 'Select all rows',
		row: (name) => `Select row ${name}`,
		unavailable: (name, reason) => `Row ${name} cannot be selected: ${reason}`
	}
};
const { row, all } = selectionLocators(subject.names);

describeSelection(subject);

describe('the checkbox column', () => {
	test('adds no header cell without selection', async () => {
		const screen = await render(TableSelectionHost, { selection: false });

		expect(subject.root(screen).querySelectorAll('thead th')).toHaveLength(2);
	});

	test('the labels are merged over the defaults', async () => {
		const screen = await renderSelecting(TableSelectionHost, {
			rowLabel: (account) => account.name,
			labels: { selectAll: 'Alla', selectRow: (name) => `Välj ${name}` }
		});

		await expect.element(screen.getByRole('checkbox', { name: 'Alla' })).toBeVisible();
		await expect.element(screen.getByRole('checkbox', { name: 'Välj Travel' })).toBeVisible();
	});

	test('the empty row spans the checkbox column too', async () => {
		const screen = await renderSelecting(TableSelectionHost, { items: [] });
		const cell = screen.getByText('No results').element().closest('td');

		expect(cell).toHaveAttribute('colspan', '3');
		expectContract(subject.root(screen), 'table', { ignore: subject.ignore });
	});
});

describe('with row activation', () => {
	test('a click on a checkbox does not activate the row', async () => {
		const onrowactivate = vi.fn();
		const screen = await renderSelecting(TableSelectionHost, { onrowactivate });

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
		const screen = await renderSelecting(TableSelectionHost, {
			onrowactivate,
			selectable: (account) => (account.id === 2 ? 'Locked' : true)
		});
		const table = screen.getByRole('table').element();

		table.querySelector<HTMLElement>('[data-key="1"] [data-ui-table-select]')!.click();
		table.querySelector<HTMLElement>('[data-key="2"] [data-ui-table-select]')!.click();
		expect(onrowactivate).not.toHaveBeenCalled();
	});
});
