import { afterEach, describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import {
	accountCollection,
	cleanupCollections,
	type Account
} from '../test/collection-fixtures.svelte.js';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import { localSource } from './sources.js';
import SelectionHost from './SelectionHost.svelte';
import { tick } from 'svelte';

afterEach(cleanupCollections);

const items: Account[] = [1, 2, 3, 4, 5].map((id) => ({
	id,
	name: `Account ${id}`,
	balance: id,
	active: true
}));

async function setup(
	options: {
		selectable?: (account: Account) => boolean | string;
		onchange?: (next: ReadonlySet<CollectionKey>) => void;
		value?: () => ReadonlySet<CollectionKey>;
	} = {}
) {
	const collection = accountCollection(
		localSource(() => items),
		{ pageSize: 5, selection: options }
	);
	const screen = await render(SelectionHost, { collection });

	return { collection, screen, selection: collection.selection! };
}

const row = (screen: Awaited<ReturnType<typeof render>>, key: number) =>
	screen.getByRole('checkbox', { name: `Row ${key}` });

describe('row checkboxes', () => {
	test('a click toggles the row and the checkbox shows it', async () => {
		const { screen, selection } = await setup();

		await row(screen, 2).click();

		expect([...selection.keys]).toEqual([2]);
		await expect.element(row(screen, 2)).toBeChecked();
		await row(screen, 2).click();
		await expect.element(row(screen, 2)).not.toBeChecked();
	});

	test('Shift+click selects the range from the anchor', async () => {
		const { screen, selection } = await setup();

		await row(screen, 2).click();
		await row(screen, 4).click({ modifiers: ['Shift'] });
		await row(screen, 5).click();

		expect([...selection.keys]).toEqual([2, 3, 4, 5]);
		await expect.element(row(screen, 3)).toBeChecked();
	});

	test('Shift+Space selects the range once, from the keyboard', async () => {
		const { screen, selection } = await setup();

		await row(screen, 1).click();
		row(screen, 4).element().focus();
		await userEvent.keyboard('{Shift>} {/Shift}');

		expect([...selection.keys]).toEqual([1, 2, 3, 4]);
		await expect.element(row(screen, 4)).toBeChecked();
	});

	test('repeated keydown events before the release still toggle once', async () => {
		const { screen, selection } = await setup();
		const input = row(screen, 4).element();

		await row(screen, 1).click();
		input.focus();
		await userEvent.keyboard('{Shift>}');
		for (let count = 0; count < 3; count += 1) {
			input.dispatchEvent(
				new KeyboardEvent('keydown', { key: ' ', shiftKey: true, repeat: true, bubbles: true })
			);
		}
		await userEvent.keyboard('{Shift>} {/Shift}');

		expect([...selection.keys]).toEqual([1, 2, 3, 4]);
	});

	test('releasing Shift before Space still selects the range', async () => {
		const { screen, selection } = await setup();

		await row(screen, 1).click();
		row(screen, 4).element().focus();
		await userEvent.keyboard('{Shift>}{ >}{/Shift}{/ }');

		expect([...selection.keys]).toEqual([1, 2, 3, 4]);
	});

	test('a plain click after an abandoned Shift+Space toggles only the row', async () => {
		const { screen, selection } = await setup();

		await row(screen, 1).click();
		const input = row(screen, 4).element();

		input.focus();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', shiftKey: true, bubbles: true }));
		input.blur();
		await row(screen, 4).click();

		expect([...selection.keys]).toEqual([1, 4]);
	});

	test('Space alone toggles the row', async () => {
		const { screen, selection } = await setup();

		row(screen, 3).element().focus();
		await userEvent.keyboard(' ');

		expect([...selection.keys]).toEqual([3]);
	});

	test('a disabled row cannot be toggled and a range skips it', async () => {
		const { screen, selection } = await setup({
			selectable: (account) => account.id !== 2 || 'Locked'
		});

		await row(screen, 1).click();
		await row(screen, 3).click({ modifiers: ['Shift'] });

		expect([...selection.keys]).toEqual([1, 3]);
		await expect.element(row(screen, 2)).toBeDisabled();
	});
});

describe('select-all checkbox', () => {
	test('selects the page, shows some, and deselects it', async () => {
		const { screen, selection } = await setup();
		const all = screen.getByRole('checkbox', { name: 'All' });

		await row(screen, 1).click();
		await expect.element(all).toHaveProperty('indeterminate', true);
		await all.click();

		expect([...selection.keys]).toEqual([1, 2, 3, 4, 5]);
		await expect.element(all).toBeChecked();
		await expect.element(all).toHaveProperty('indeterminate', false);
		await all.click();
		expect(selection.keys.size).toBe(0);
	});
});

describe('controlled app', () => {
	test('a rejected proposal leaves every checkbox as the app set', async () => {
		const proposals: ReadonlySet<CollectionKey>[] = [];
		const { screen } = await setup({
			value: () => new Set([1]),
			onchange: (next) => proposals.push(next)
		});
		const all = screen.getByRole('checkbox', { name: 'All' });

		await row(screen, 2).click();
		await all.click();

		expect(proposals).toHaveLength(2);
		await expect.element(row(screen, 2)).not.toBeChecked();
		await expect.element(row(screen, 1)).toBeChecked();
		await expect.element(all).not.toBeChecked();
		await expect.element(all).toHaveProperty('indeterminate', true);
	});

	test('a deferred proposal shows only once the app accepts it', async () => {
		let current: ReadonlySet<CollectionKey> = $state(new Set());
		let proposal: ReadonlySet<CollectionKey> | undefined;
		const { screen } = await setup({
			value: () => current,
			onchange: (next) => (proposal = next)
		});

		await row(screen, 2).click();
		await tick();
		await expect.element(row(screen, 2)).not.toBeChecked();

		current = proposal!;

		await expect.element(row(screen, 2)).toBeChecked();
	});
});
