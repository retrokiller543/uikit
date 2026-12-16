// Shared by the Table and DataView selection tests; excluded from the package. `describeSelection`
// registers the cases both components must pass, and each test file adds its component's own.
import type { CollectionKey } from '@tosic/uikit-core/collection';
import type { Component } from 'svelte';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { localSource } from '../collection/sources.js';
import type { SelectionChange, SelectionOptions } from '../collection/types.js';
import {
	accountCollection,
	accounts,
	fiveAccounts,
	type Account,
	type AccountCollection
} from './collection-fixtures.svelte.js';
import { expectContract } from './contract.js';

/** A rendered host. */
type Screen = Awaited<ReturnType<typeof render>>;

/** The props the selection hosts of both components take. */
export type SelectionHostProps = {
	items?: readonly Account[];
	collection?: AccountCollection;
	/** Passed on as it is; a host has no default, so that the component's own shows. */
	selection?: boolean;
	selected?: ReadonlySet<CollectionKey>;
	selectable?: (account: Account) => boolean | string;
	onselectionchange?: (next: ReadonlySet<CollectionKey>, change: SelectionChange) => void;
	/** Shows the bound set, to prove the binding. */
	show?: boolean;
};

/** The component under test. */
export type SelectionSubject = {
	/** Its contract, whose name also prefixes its parts. */
	contract: 'table' | 'data-view';
	/** Attributes of the test that the contract check skips. */
	ignore: string[];
	host: Component<SelectionHostProps>;
	/** The component's root element. */
	root: (screen: Screen) => Element;
	/** The default accessible names of its checkboxes. */
	names: {
		all: string;
		row: (name: string) => string;
		unavailable: (name: string, reason: string) => string;
	};
};

/** Finds the checkboxes of a subject by their default names, and the bound set its host shows. */
export function selectionLocators(names: SelectionSubject['names']) {
	return {
		row: (screen: Screen, name: string) =>
			screen.getByRole('checkbox', { name: names.row(name), exact: true }),
		all: (screen: Screen) => screen.getByRole('checkbox', { name: names.all, exact: true }),
		bound: (screen: Screen) => screen.getByTestId('bound')
	};
}

/** Renders a host with selection on, unless the props say otherwise. */
export function renderSelecting<Props extends SelectionHostProps>(
	host: Component<Props>,
	props?: NoInfer<Props>
) {
	return render(host, { selection: true, ...props } as Props);
}

/** Five accounts in pages of two, with a selection. */
function pagedAccounts(selection: SelectionOptions<Account> = {}): AccountCollection {
	return accountCollection(
		localSource(() => fiveAccounts),
		{ selection }
	);
}

/** Registers the selection cases that Table and DataView share. */
export function describeSelection({ contract, ignore, host, root, names }: SelectionSubject): void {
	const { row, all, bound } = selectionLocators(names);
	const entry = (screen: Screen, key: number) => root(screen).querySelector(`[data-key="${key}"]`);

	/** Renders the host, showing the bound set, inside a form. */
	async function renderInForm(props: SelectionHostProps) {
		const form = document.createElement('form');

		document.body.append(form);
		onTestFinished(() => form.remove());

		return {
			form,
			screen: await render(host, { target: form, props: { selection: true, show: true, ...props } })
		};
	}

	test('selection is off by default', async () => {
		const screen = await render(host);

		expect(screen.getByRole('checkbox').elements()).toHaveLength(0);
		expect(root(screen).querySelector(`[data-ui-${contract}-select-all]`)).toBeNull();
		expect(root(screen).querySelector(`[data-ui-${contract}-select]`)).toBeNull();
		expectContract(root(screen), contract, { ignore });
	});

	describe('selection of items', () => {
		test('a click selects the row, binds the set and marks the row', async () => {
			const onselectionchange = vi.fn();
			const screen = await renderSelecting(host, { show: true, onselectionchange });

			await row(screen, '2').click();

			await expect.element(row(screen, '2')).toBeChecked();
			await expect.element(bound(screen)).toHaveTextContent('2');
			expect(entry(screen, 2)).toHaveAttribute('data-selected');
			expect(entry(screen, 1)).not.toHaveAttribute('data-selected');
			expect(onselectionchange.mock.calls[0][1]).toEqual({ reason: 'row', key: 2 });
			expect([...onselectionchange.mock.calls[0][0]]).toEqual([2]);
			expectContract(root(screen), contract, { ignore });
			await row(screen, '2').click();
			await expect.element(row(screen, '2')).not.toBeChecked();
			await expect.element(bound(screen)).toHaveTextContent('');
		});

		test('the bound set is shown, and select-all is tri-state', async () => {
			const screen = await renderSelecting(host, { selected: new Set([1]), show: true });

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
			const screen = await renderSelecting(host, { items: fiveAccounts, show: true });

			await row(screen, '2').click();
			await row(screen, '4').click({ modifiers: ['Shift'] });
			await expect.element(bound(screen)).toHaveTextContent('2,3,4');
			await row(screen, '5').click();
			(row(screen, '1').element() as HTMLElement).focus();
			await userEvent.keyboard('{Shift>} {/Shift}');
			await expect.element(bound(screen)).toHaveTextContent('1,2,3,4,5');
		});

		test('Shift+Space selects the range also when the items refresh before its release', async () => {
			const screen = await renderSelecting(host, { items: fiveAccounts, show: true });

			await row(screen, '1').click();
			(row(screen, '3').element() as HTMLElement).focus();
			await userEvent.keyboard('{Shift>}{ >}{/Shift}');
			await screen.rerender({ items: fiveAccounts.map((account) => ({ ...account })) });
			await userEvent.keyboard('{/ }');

			await expect.element(bound(screen)).toHaveTextContent('1,2,3');
		});

		test('a row that is not selectable is named with its reason and stays through select-all', async () => {
			const screen = await renderSelecting(host, {
				selected: new Set([2]),
				show: true,
				selectable: (account) => (account.id === 2 ? 'Locked' : account.id !== 3)
			});
			const locked = screen.getByRole('checkbox', { name: names.unavailable('2', 'Locked') });

			await expect.element(locked).toBeDisabled();
			await expect.element(locked).toBeChecked();
			await expect.element(row(screen, '3')).toBeDisabled();
			expect(entry(screen, 2)).toHaveAttribute('data-unavailable');
			expect(entry(screen, 1)).not.toHaveAttribute('data-unavailable');
			await all(screen).click();
			await expect.element(bound(screen)).toHaveTextContent('1,2');
			await all(screen).click();
			await expect.element(bound(screen)).toHaveTextContent('2');
			expectContract(root(screen), contract, { ignore });
		});

		test.each([undefined, null])(
			'`selectable` returning %s locks the row, as on a collection',
			async (missing) => {
				const selectable = (account: Account) => (account.id === 2 ? (missing as never) : true);
				const screen = await renderSelecting(host, { selectable, show: true });

				await expect.element(row(screen, '2')).toBeDisabled();
				expect(entry(screen, 2)).toHaveAttribute('data-unavailable');
				await all(screen).click();
				await expect.element(bound(screen)).toHaveTextContent('1,3');
				await screen.rerender({ collection: pagedAccounts({ selectable }) });
				await expect.element(row(screen, '1')).toBeEnabled();
				await expect.element(row(screen, '2')).toBeDisabled();
			}
		);

		test('select-all is disabled when no row can be selected', async () => {
			const screen = await renderSelecting(host, { selectable: () => false });

			await expect.element(all(screen)).toBeDisabled();
		});
	});

	describe('selection in a form', () => {
		test('a reset leaves the row checkboxes as the selection is', async () => {
			const { form, screen } = await renderInForm({ selected: new Set([3]) });

			await row(screen, '1').click();
			await row(screen, '2').click();
			await row(screen, '3').click();
			form.reset();
			await Promise.resolve();

			await expect.element(bound(screen)).toHaveTextContent('1,2');
			expect(row(screen, '1').element()).toHaveProperty('checked', true);
			expect(row(screen, '2').element()).toHaveProperty('checked', true);
			expect(row(screen, '3').element()).toHaveProperty('checked', false);
			await row(screen, '1').click();
			await expect.element(bound(screen)).toHaveTextContent('2');
		});

		test.each([
			['all', [], '1,2,3', true, ''],
			['none', [1, 2, 3], '', false, '1,2,3']
		])(
			'a reset leaves select-all showing %s',
			async (_, initial, chosen, checked, afterNextClick) => {
				const { form, screen } = await renderInForm({ selected: new Set(initial) });

				await all(screen).click();
				await expect.element(bound(screen)).toHaveTextContent(chosen);
				form.reset();
				await Promise.resolve();

				expect(all(screen).element()).toHaveProperty('checked', checked);
				expect(all(screen).element()).toHaveProperty('indeterminate', false);
				await all(screen).click();
				await expect.element(bound(screen)).toHaveTextContent(afterNextClick);
			}
		);
	});

	describe('selection of a collection', () => {
		test('select-all takes the shown page and keeps the keys of other pages', async () => {
			const collection = pagedAccounts();
			const screen = await renderSelecting(host, { collection });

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
			const collection = pagedAccounts({ value: () => new Set(), onchange: () => {} });
			const screen = await renderSelecting(host, { collection });

			await row(screen, '1').click();
			await expect.element(row(screen, '1')).not.toBeChecked();
		});

		test('a collection without the option throws `selection-unavailable`', async () => {
			const collection = accountCollection(localSource(() => accounts));
			const screen = await renderSelecting(host, { collection });

			expect(screen.getByTestId('error-code').element().textContent).toBe('selection-unavailable');
			expect(screen.getByTestId('error').element().textContent).toContain(
				'created without the `selection` option'
			);
		});
	});
}
