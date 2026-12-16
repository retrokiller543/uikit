import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	accountCollection,
	accounts,
	cleanupCollections,
	fiveAccounts,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import {
	drag,
	handleElement,
	ignore as reorderIgnore,
	itemLabel,
	items,
	live,
	view,
	type Screen
} from '../../test/data-view-fixtures.js';
import { centre, firePointer } from '../../test/sortable-fixtures.js';
import {
	describeSelection,
	renderSelecting,
	selectionLocators,
	type SelectionSubject
} from '../../test/selection-suite.js';
import DataViewSelectionHost from './DataViewSelectionHost.svelte';

afterEach(cleanupCollections);

const subject: SelectionSubject = {
	contract: 'data-view',
	ignore: [...reorderIgnore, 'data-testid'],
	host: DataViewSelectionHost,
	root: view,
	names: {
		all: 'Select all items',
		row: (name) => `Select ${name}`,
		unavailable: (name, reason) => `${name} cannot be selected: ${reason}`
	}
};
const { row: box, all, bound } = selectionLocators(subject.names);
const order = (screen: Screen) =>
	items(screen).map((item) => item.querySelector('[data-testid^="name-"]')?.textContent);

describeSelection(subject);

describe('in the view', () => {
	test('the item snippet is told whether the item is selected and unavailable', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, {
			selected: new Set([2]),
			selectable: (account) => account.id !== 3
		});

		await expect.element(screen.getByTestId('state-1')).toHaveTextContent('false/false');
		await expect.element(screen.getByTestId('state-2')).toHaveTextContent('true/false');
		await expect.element(screen.getByTestId('state-3')).toHaveTextContent('false/true');
		await box(screen, '1').click();
		await expect.element(screen.getByTestId('state-1')).toHaveTextContent('true/false');
	});

	test('select-all is outside the list and not an item', async () => {
		const screen = await renderSelecting(DataViewSelectionHost);

		expect(all(screen).element().closest('[role="list"]')).toBeNull();
		expect(view(screen).querySelectorAll('[role="list"] [role="listitem"]')).toHaveLength(3);
	});

	test('select-all works in the grid too', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, { layout: 'grid', show: true });

		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('1,2,3');
	});

	test('the labels are merged over the defaults', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, {
			itemLabel,
			labels: { selectAll: 'Alla', selectItem: (name) => `Välj ${name}` }
		});

		await expect.element(screen.getByRole('checkbox', { name: 'Alla' })).toBeVisible();
		await expect.element(screen.getByRole('checkbox', { name: 'Välj Travel' })).toBeVisible();
	});

	test('a single item has its checkbox', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, { items: [accounts[0]] });

		await expect.element(box(screen, '1')).toBeVisible();
		await expect.element(all(screen)).toBeEnabled();
	});

	test('an empty view keeps select-all, disabled', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, { items: [] });

		await expect.element(screen.getByText('No results')).toBeVisible();
		await expect.element(all(screen)).toBeDisabled();
		expectContract(view(screen), 'data-view', { ignore: subject.ignore });
	});

	test('selection survives a layout change and a reorder', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, {
			reorderable: true,
			itemLabel,
			show: true,
			layout: 'list',
			toggle: true
		});

		await screen.getByRole('checkbox', { name: 'Select Travel' }).click();
		await screen.getByRole('button', { name: 'Grid' }).click();
		await expect.element(screen.getByRole('checkbox', { name: 'Select Travel' })).toBeChecked();
		await screen.getByRole('button', { name: 'Reorder Travel' }).element().focus();
		await userEvent.keyboard(' {ArrowRight} ');
		await expect.poll(() => order(screen)).toEqual(['Household', 'Savings', 'Travel']);
		await expect.element(screen.getByRole('checkbox', { name: 'Select Travel' })).toBeChecked();
		await expect.element(bound(screen)).toHaveTextContent('2');
	});

	test('the loading placeholder shows no checkboxes', async () => {
		const collection = accountCollection(gatedLoader().loader, { selection: {} });
		const screen = await renderSelecting(DataViewSelectionHost, {
			collection,
			withPlaceholder: true
		});

		expect(view(screen).querySelectorAll('[role="listitem"] input')).toHaveLength(0);
		expect(view(screen).querySelector('template')?.content.querySelector('input')).toBeNull();
	});
});

describe.each([
	['handle', true],
	['item', { pointer: 'item' as const }]
])('a checkbox in pointer mode %s', (_, mode) => {
	const start = {
		reorderable: mode,
		itemLabel,
		show: true,
		style: 'width: 600px'
	};

	test.each(['mouse', 'pen', 'touch'] as const)(
		'a %s press on the checkbox or its part reaches the document and starts no drag',
		async (type) => {
			const onreorder = vi.fn();
			const onpointerdown = vi.fn();
			const screen = await renderSelecting(DataViewSelectionHost, { ...start, onreorder });
			const [first, , last] = items(screen);
			const sources = [
				first.querySelector('input')!,
				first.querySelector('[data-ui-data-view-select]')!
			];

			document.addEventListener('pointerdown', onpointerdown);
			onTestFinished(() => document.removeEventListener('pointerdown', onpointerdown));

			for (const source of sources) {
				firePointer(source, 'pointerdown', centre(source), type);
				expect(onpointerdown.mock.lastCall?.[0].target).toBe(source);
				firePointer(source, 'pointermove', centre(last), type);
				expect(view(screen).querySelector('[data-ui-sortable-dragging]')).toBeNull();
				firePointer(source, 'pointerup', centre(last), type);
			}

			await Promise.resolve();
			expect(onpointerdown).toHaveBeenCalledTimes(2);
			expect(onreorder).not.toHaveBeenCalled();
			expect(order(screen)).toEqual(['Household', 'Travel', 'Savings']);
		}
	);

	test('the item still drags after a press on its checkbox part', async () => {
		const screen = await renderSelecting(DataViewSelectionHost, start);
		const [first, , last] = items(screen);
		const part = first.querySelector('[data-ui-data-view-select]')!;
		const source =
			mode === true ? handleElement(screen, 'Household') : screen.getByTestId('name-1').element();

		firePointer(part, 'pointerdown', centre(part));
		firePointer(part, 'pointerup', centre(part));
		await drag(source, last);

		await expect.poll(() => order(screen)).toEqual(['Travel', 'Savings', 'Household']);
	});

	test('Space and Shift+Space belong to the checkbox, arrows do not move the item', async () => {
		const onreorder = vi.fn();
		const screen = await renderSelecting(DataViewSelectionHost, {
			...start,
			onreorder,
			items: fiveAccounts
		});

		(box(screen, 'Account 1').element() as HTMLElement).focus();
		await userEvent.keyboard(' ');
		await expect.element(bound(screen)).toHaveTextContent('1');
		await userEvent.keyboard('{ArrowDown}{ArrowRight}');
		(box(screen, 'Account 3').element() as HTMLElement).focus();
		await userEvent.keyboard('{Shift>} {/Shift}');
		await expect.element(bound(screen)).toHaveTextContent('1,2,3');
		await userEvent.keyboard('{ArrowDown}{ArrowUp}');
		expect(onreorder).not.toHaveBeenCalled();
		expect(live(screen).textContent).toBe('');
		expect(order(screen)).toEqual(fiveAccounts.map((account) => account.name));
	});
});
