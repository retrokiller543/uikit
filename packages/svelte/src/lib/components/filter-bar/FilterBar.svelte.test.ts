import type { ComponentProps } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import {
	accountCollection,
	cleanupCollections,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import FilterBar from './FilterBar.svelte';
import FilterBarTestHost from './FilterBarTestHost.svelte';

afterEach(cleanupCollections);

async function open(props: ComponentProps<typeof FilterBarTestHost> = {}) {
	const screen = await render(FilterBarTestHost, props);
	const state = () => JSON.parse(screen.getByTestId('query').element().textContent ?? '{}');
	const bar = () => screen.container.querySelector('search') as HTMLElement;
	const summary = () =>
		screen.container.querySelector('[data-ui-filter-bar-summary]') as HTMLElement;

	return { screen, state, bar, summary };
}

const press = (screen: Awaited<ReturnType<typeof open>>['screen'], name: string) =>
	(screen.getByRole('button', { name, exact: true }).element() as HTMLElement).click();

test('a named search holds the controls, with no toolbar, and keeps the contract closed', async () => {
	const { screen, bar } = await open();

	await expect.element(bar()).toBeVisible();
	expect(bar().getAttribute('role')).toBeNull();
	expect(bar().getAttribute('aria-label')).toBe('Accounts');
	await expect.element(screen.getByRole('searchbox', { name: 'Search' })).toBeVisible();
	await expect.element(screen.getByRole('checkbox', { name: 'Active' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'City: Any' })).toBeVisible();
	await expect.element(screen.getByRole('combobox', { name: 'Sort by' })).toBeVisible();
	expectContract(bar(), 'filter-bar');
});

test('the bar keeps its contract with Reset shown', async () => {
	const { screen, bar } = await open({ initialActive: true });

	await expect.element(screen.getByRole('button', { name: 'Reset' })).toBeVisible();
	expectContract(bar(), 'filter-bar');
});

test('criteria chooses and orders what shows, and a hidden active criterion still resets', async () => {
	const { screen, state } = await open({ criteria: ['balance', 'active'], initialActive: true });

	await expect.element(screen.getByRole('button', { name: 'Balance: from 500' })).toBeVisible();
	await expect.element(screen.getByRole('searchbox')).not.toBeInTheDocument();
	await expect.element(screen.getByRole('button', { name: 'City: Any' })).not.toBeInTheDocument();

	await expect.element(screen.getByRole('button', { name: 'Reset' })).toBeVisible();
	press(screen, 'Reset');
	await expect.poll(() => state().criteria.balance).toEqual({});
});

test('the boolean checkbox writes true or null and follows outside changes', async () => {
	const { screen, state } = await open();
	const active = screen.getByRole('checkbox', { name: 'Active' });

	await active.click();
	expect(state().criteria.active).toBe(true);
	await active.click();
	expect(state().criteria.active).toBeNull();
	press(screen, 'Active outside');
	await expect.element(active).toBeChecked();
	await active.click();
	expect(state().criteria.active).toBeNull();
	await expect.element(active).not.toBeChecked();
});

test('the sort select writes one key, clears with Default, and shows an outside change', async () => {
	const { screen, state } = await open();
	const sort = screen.getByRole('combobox', { name: 'Sort by' });

	await expect.element(sort.getByRole('option', { name: 'Name (ascending)' })).toBeInTheDocument();
	await sort.selectOptions('Balance (descending)');
	expect(state().sort).toEqual([{ id: 'balance', direction: 'descending' }]);
	press(screen, 'Sort outside');
	await expect.element(sort).toHaveDisplayValue('Name (descending)');
	await sort.selectOptions('Default');
	expect(state().sort).toEqual([]);
});

test('the sort select is left out without sorts or with sort off', async () => {
	const first = await open({ withoutSorts: true });

	await expect.element(first.screen.getByRole('combobox')).not.toBeInTheDocument();

	const second = await open({ sort: false });

	await expect.element(second.screen.getByRole('combobox')).not.toBeInTheDocument();
});

test('a form reset leaves the checkbox and the sort in step with the query', async () => {
	const { screen, state } = await open({ inForm: true });

	await screen.getByRole('checkbox', { name: 'Active' }).click();
	await screen.getByRole('combobox', { name: 'Sort by' }).selectOptions('Name (ascending)');
	await screen.getByRole('button', { name: 'Reset form' }).click();
	await new Promise((resolve) => setTimeout(resolve, 50));

	expect(state().criteria.active).toBe(true);
	expect(state().sort).toEqual([{ id: 'name', direction: 'ascending' }]);
	await expect.element(screen.getByRole('checkbox', { name: 'Active' })).toBeChecked();
	await expect
		.element(screen.getByRole('combobox', { name: 'Sort by' }))
		.toHaveDisplayValue('Name (ascending)');
});

test('neither Enter in the search nor a button of the bar submits a surrounding form', async () => {
	const { screen, state, bar } = await open({ inForm: true, initialActive: true });
	const buttons = [...bar().querySelectorAll('button')];

	await userEvent.type(screen.getByRole('searchbox'), 'sav{Enter}');
	buttons.forEach((button) => button.click());

	expect(buttons.length).toBeGreaterThan(1);
	await expect.poll(() => state().criteria.q).toBe('');
	await expect.element(screen.getByTestId('submits')).toHaveTextContent('0');
});

test('Reset shows while a criterion is active, clears it and moves focus into the bar', async () => {
	const { screen, state } = await open();

	await expect.element(screen.getByRole('button', { name: 'Reset' })).not.toBeInTheDocument();
	await screen.getByRole('checkbox', { name: 'Active' }).click();
	const reset = screen.getByRole('button', { name: 'Reset' });

	await reset.click();

	expect(state().criteria.active).toBeNull();
	await expect.element(reset).not.toBeInTheDocument();
	expect(document.activeElement).toBe(screen.getByRole('searchbox').element());
});

test('Reset moves focus to the bar itself when there is no search field', async () => {
	const { screen, bar } = await open({ criteria: ['active'] });

	await screen.getByRole('checkbox', { name: 'Active' }).click();
	await screen.getByRole('button', { name: 'Reset' }).click();

	expect(document.activeElement).toBe(bar());
});

test('a value chosen in a panel makes the chip active until Reset clears it', async () => {
	const { screen, state } = await open();
	const chip = () => screen.getByRole('button', { name: /^City/ }).element().parentElement!;

	await screen.getByRole('button', { name: 'City: Any' }).click();
	await screen.getByRole('button', { name: 'Malmo' }).click();
	expect(state().criteria.city).toBe('Malmo');
	await expect.element(chip()).toHaveAttribute('data-active');
	press(screen, 'Reset');
	await expect.poll(() => state().criteria.city).toBeNull();
	await expect.element(screen.getByRole('button', { name: 'City: Any' })).toBeVisible();
	await expect.element(chip()).not.toHaveAttribute('data-active');
});

test('the summary is mounted from the start and reports the whole collection', async () => {
	const { screen, summary } = await open();

	await expect.element(summary()).toHaveTextContent('3 results');
	expectContract(summary(), 'filter-bar', { part: 'summary' });
	press(screen, 'Add account');
	await expect.element(summary()).toHaveTextContent('4 results');
});

test('the summary does not announce on first load and can be turned off', async () => {
	const { summary: find } = await open();
	const summary = find();
	const changes: string[] = [];
	const observer = new MutationObserver(() => changes.push(summary.textContent ?? ''));

	observer.observe(summary, { childList: true, characterData: true, subtree: true });
	await new Promise((resolve) => setTimeout(resolve, 50));
	observer.disconnect();

	expect(summary.textContent).toBe('3 results');
	expect(changes).toEqual([]);

	const off = await open({ summary: false });

	expect(off.summary()).toBeNull();
});

test('the summary stays mounted and empty until a load succeeds', async () => {
	const { loader, fail, answer } = gatedLoader();
	const collection = accountCollection(loader);
	const screen = await render(FilterBar, { collection, 'aria-label': 'Accounts' });
	const summary = screen.getByRole('status').element();

	expect(summary.textContent).toBe('');
	await fail(0, new Error('offline'));
	expect(collection.status).toBe('error');
	expect(summary.textContent).toBe('');

	collection.refresh();
	await answer(1, { items: [], total: 0 });
	expect(summary.textContent).toBe('0 results');
});

test('labels merge over the defaults', async () => {
	const { screen, summary } = await open({
		labels: { reset: 'Rensa', results: (total) => `${total} träffar`, sort: 'Sortera' }
	});

	await expect.element(summary()).toHaveTextContent('3 träffar');
	await expect.element(screen.getByRole('combobox', { name: 'Sortera' })).toBeVisible();
	await screen.getByRole('checkbox', { name: 'Active' }).click();
	await expect.element(screen.getByRole('button', { name: 'Rensa' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'City: Any' })).toBeVisible();
});

test('the default value text names a range as from, up to or both', async () => {
	const { screen } = await open();

	await screen.getByRole('button', { name: 'Balance: Any' }).click();
	await screen.getByRole('spinbutton', { name: 'Min' }).fill('5');
	await expect.element(screen.getByRole('button', { name: 'Balance: from 5' })).toBeVisible();
	await screen.getByRole('spinbutton', { name: 'Max' }).fill('9');
	await expect.element(screen.getByRole('button', { name: 'Balance: 5 to 9' })).toBeVisible();
});

test('the row wraps with no theme', async () => {
	const { bar } = await open();
	const style = getComputedStyle(bar());

	expect(style.display).toBe('flex');
	expect(style.flexWrap).toBe('wrap');
});

test('an app can set its own tabindex on the bar', async () => {
	const { bar } = await open({ tabindex: 0 });

	expect(bar().getAttribute('tabindex')).toBe('0');
	expect((await open()).bar().getAttribute('tabindex')).toBe('-1');
});
