import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import { localSource } from '../../collection/sources.js';
import {
	accountCollection,
	accounts,
	cleanupCollections,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import { ignore as reorderIgnore, items as itemsOf } from '../../test/data-view-fixtures.js';
import { centre, firePointer } from '../../test/sortable-fixtures.js';
import DataViewSelectionHost from './DataViewSelectionHost.svelte';

afterEach(cleanupCollections);

const ignore = [...reorderIgnore, 'data-testid'];
const more = [1, 2, 3, 4, 5].map((id) => ({
	id,
	name: `Account ${id}`,
	balance: id,
	active: true
}));

type Screen = Awaited<ReturnType<typeof render>>;

const box = (screen: Screen, name: string) =>
	screen.getByRole('checkbox', { name: new RegExp(`^Select ${name}$`) });
const all = (screen: Screen) => screen.getByRole('checkbox', { name: 'Select all items' });
const bound = (screen: Screen) => screen.getByTestId('bound');
const view = (screen: Screen) => screen.getByTestId('view').element();
const order = (screen: Screen) =>
	itemsOf(screen).map((item) => item.querySelector('[data-testid^="name-"]')?.textContent);

test('selection is off by default', async () => {
	const screen = await render(DataViewSelectionHost, { selection: false });

	expect(screen.getByRole('checkbox').elements()).toHaveLength(0);
	expect(view(screen).querySelector('[data-ui-data-view-select-all]')).toBeNull();
	expectContract(view(screen), 'data-view', { ignore });
});

describe('items mode', () => {
	test('a click selects the item, binds the set, marks it and tells the snippet', async () => {
		const onselectionchange = vi.fn();
		const screen = await render(DataViewSelectionHost, { show: true, onselectionchange });

		await box(screen, '2').click();

		await expect.element(box(screen, '2')).toBeChecked();
		await expect.element(bound(screen)).toHaveTextContent('2');
		expect(view(screen).querySelector('[data-key="2"]')).toHaveAttribute('data-selected');
		expect(view(screen).querySelector('[data-key="1"]')).not.toHaveAttribute('data-selected');
		await expect.element(screen.getByTestId('state-2')).toHaveTextContent('true/false');
		expect(onselectionchange.mock.calls[0][1]).toEqual({ reason: 'row', key: 2 });
		expect([...onselectionchange.mock.calls[0][0]]).toEqual([2]);
		expectContract(view(screen), 'data-view', { ignore });
		await box(screen, '2').click();
		await expect.element(box(screen, '2')).not.toBeChecked();
		await expect.element(bound(screen)).toHaveTextContent('');
	});

	test('select-all is tri-state, outside the list and not an item', async () => {
		const screen = await render(DataViewSelectionHost, { selected: new Set([1]), show: true });
		const list = view(screen).querySelector('[data-ui-data-view-list]')!;

		expect(all(screen).element().closest('[role="list"]')).toBeNull();
		expect(list.querySelectorAll('[role="listitem"]')).toHaveLength(3);
		expect(all(screen).element()).toHaveProperty('indeterminate', true);
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('1,2,3');
		expect(all(screen).element()).toHaveProperty('checked', true);
		expect(all(screen).element()).toHaveProperty('indeterminate', false);
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('');
		expect(all(screen).element()).toHaveProperty('checked', false);
	});

	test('select-all works in the grid too', async () => {
		const screen = await render(DataViewSelectionHost, { layout: 'grid', show: true });

		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('1,2,3');
	});

	test('Shift+click and Shift+Space select the range from the last item', async () => {
		const screen = await render(DataViewSelectionHost, { items: more, show: true });

		await box(screen, '2').click();
		await box(screen, '4').click({ modifiers: ['Shift'] });
		await expect.element(bound(screen)).toHaveTextContent('2,3,4');
		await box(screen, '5').click();
		(box(screen, '1').element() as HTMLElement).focus();
		await userEvent.keyboard('{Shift>} {/Shift}');
		await expect.element(bound(screen)).toHaveTextContent('1,2,3,4,5');
	});

	test('an item that is not selectable is named with its reason and stays through select-all', async () => {
		const screen = await render(DataViewSelectionHost, {
			selected: new Set([2]),
			show: true,
			selectable: (account) => (account.id === 2 ? 'Locked' : account.id === 3 ? false : true)
		});
		const locked = screen.getByRole('checkbox', { name: '2 cannot be selected: Locked' });

		await expect.element(locked).toBeDisabled();
		await expect.element(locked).toBeChecked();
		await expect.element(box(screen, '3')).toBeDisabled();
		expect(view(screen).querySelector('[data-key="2"]')).toHaveAttribute('data-unavailable');
		expect(view(screen).querySelector('[data-key="1"]')).not.toHaveAttribute('data-unavailable');
		await expect.element(screen.getByTestId('state-2')).toHaveTextContent('true/true');
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('1,2');
		await all(screen).click();
		await expect.element(bound(screen)).toHaveTextContent('2');
		expectContract(view(screen), 'data-view', { ignore });
	});

	test('select-all is disabled when no item can be selected', async () => {
		const screen = await render(DataViewSelectionHost, { selectable: () => false });

		await expect.element(all(screen)).toBeDisabled();
	});

	test('the labels are merged over the defaults', async () => {
		const screen = await render(DataViewSelectionHost, {
			itemLabel: (account) => account.name,
			labels: { selectAll: 'Alla', selectItem: (name) => `Välj ${name}` }
		});

		await expect.element(screen.getByRole('checkbox', { name: 'Alla' })).toBeVisible();
		await expect.element(screen.getByRole('checkbox', { name: 'Välj Travel' })).toBeVisible();
	});

	test('the single-item and empty states still work', async () => {
		const single = await render(DataViewSelectionHost, { items: [accounts[0]] });

		await expect.element(box(single, '1')).toBeVisible();
		await single.unmount();

		const screen = await render(DataViewSelectionHost, { items: [] });

		await expect.element(screen.getByText('No results')).toBeVisible();
		await expect.element(all(screen)).toBeDisabled();
		expectContract(view(screen), 'data-view', { ignore });
	});

	test('selection survives a layout change and a reorder', async () => {
		const screen = await render(DataViewSelectionHost, {
			reorderable: true,
			itemLabel: (account) => account.name,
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
		const screen = await render(DataViewSelectionHost, { collection });

		await all(screen).click();
		expect([...collection.selection!.keys]).toEqual([1, 2]);
		collection.query.page = 2;
		await expect.element(box(screen, '3')).not.toBeChecked();
		expect(all(screen).element()).toHaveProperty('checked', false);
		await box(screen, '3').click();
		expect([...collection.selection!.keys]).toEqual([1, 2, 3]);
		collection.query.page = 1;
		await expect.element(box(screen, '1')).toBeChecked();
	});

	test('a rejecting controlled app leaves the checkbox as the selection is', async () => {
		const collection = accountCollection(
			localSource(() => more),
			{ selection: { value: () => new Set<CollectionKey>(), onchange: () => {} } }
		);
		const screen = await render(DataViewSelectionHost, { collection });

		await box(screen, '1').click();
		await expect.element(box(screen, '1')).not.toBeChecked();
	});

	test('selection on a collection without the option throws a clear error', async () => {
		const collection = accountCollection(localSource(() => accounts));
		const screen = await render(DataViewSelectionHost, { collection });

		expect(screen.getByTestId('error').element().textContent).toContain(
			'created without the `selection` option'
		);
	});

	test('the loading placeholder shows no checkboxes', async () => {
		const collection = accountCollection(gatedLoader().loader, { selection: {} });
		const screen = await render(DataViewSelectionHost, { collection, withPlaceholder: true });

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
		itemLabel: (account: { name: string }) => account.name,
		show: true,
		style: 'width: 600px'
	};

	test('a mouse press on the checkbox or its part starts no drag', async () => {
		const onreorder = vi.fn();
		const screen = await render(DataViewSelectionHost, { ...start, onreorder });
		const [first, , last] = itemsOf(screen);
		const input = first.querySelector('input')!;
		const part = first.querySelector('[data-ui-data-view-select]')!;
		const end = { x: centre(last).x, y: centre(last).y };

		for (const source of [input, part]) {
			firePointer(source, 'pointerdown', centre(source));
			firePointer(source, 'pointermove', end);
			expect(view(screen).querySelector('[data-ui-sortable-dragging]')).toBeNull();
			firePointer(source, 'pointerup', end);
		}

		await Promise.resolve();
		expect(onreorder).not.toHaveBeenCalled();
		expect(order(screen)).toEqual(['Household', 'Travel', 'Savings']);
	});

	test('Space and Shift+Space belong to the checkbox, arrows do not move the item', async () => {
		const onreorder = vi.fn();
		const screen = await render(DataViewSelectionHost, { ...start, onreorder, items: more });
		const live = view(screen).querySelector('[data-ui-sortable-live]');

		(box(screen, 'Account 1').element() as HTMLElement).focus();
		await userEvent.keyboard(' ');
		await expect.element(bound(screen)).toHaveTextContent('1');
		await userEvent.keyboard('{ArrowDown}{ArrowRight}');
		(box(screen, 'Account 3').element() as HTMLElement).focus();
		await userEvent.keyboard('{Shift>} {/Shift}');
		await expect.element(bound(screen)).toHaveTextContent('1,2,3');
		await userEvent.keyboard('{ArrowDown}{ArrowUp}');
		expect(onreorder).not.toHaveBeenCalled();
		expect(live?.textContent ?? '').toBe('');
		expect(order(screen)).toEqual(more.map((account) => account.name));
	});
});
