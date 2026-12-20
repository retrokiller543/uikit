import { flushSync } from 'svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { render, type RenderResult } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountQuery,
	accounts,
	cleanupCollections,
	externalCollection
} from '../../test/collection-fixtures.svelte.js';
import { press } from '../../test/press.js';
import { readJson } from '../../test/readJson.js';
import { typeAtEnd } from '../../test/typeAtEnd.js';
import FilterBar from './FilterBar.svelte';
import FilterBarCriterionHost from './FilterBarCriterionHost.svelte';

const debounce = 150;

afterEach(() => {
	vi.useRealTimers();
	cleanupCollections();
});

/**
 * Opens the panel of the Balance chip and then stops the clock, so only `settle` and the retries
 * of `expect.element` let the debounce pass.
 */
async function openPanel(screen: Pick<RenderResult<any>, 'getByRole'>) {
	const min = screen.getByRole('spinbutton', { name: 'Min' });

	await screen.getByRole('button', { name: 'Balance: Any' }).click();
	await expect.element(min).toBeVisible();
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

	return min;
}

async function openRange(props: { inForm?: boolean } = {}) {
	const screen = await render(FilterBarCriterionHost, { id: 'balance', debounce, ...props });
	const criteria = () => {
		flushSync();

		return readJson(screen, 'criteria');
	};

	return { screen, criteria, min: await openPanel(screen) };
}

const settle = () => vi.advanceTimersByTimeAsync(debounce * 2);

test('a range is written after the debounce, not before', async () => {
	const { criteria, min } = await openRange();

	await typeAtEnd(min, '5');
	await vi.advanceTimersByTimeAsync(debounce - 1);
	expect(criteria().balance).toEqual({});

	await vi.advanceTimersByTimeAsync(1);
	expect(criteria().balance).toEqual({ min: 5 });
});

// The open panel covers the host buttons, so the tests press them without the pointer.
test('Min and Max typed within one debounce are both written', async () => {
	const { screen, criteria, min } = await openRange();

	await typeAtEnd(min, '5');
	await typeAtEnd(screen.getByRole('spinbutton', { name: 'Max' }), '9');
	await vi.advanceTimersByTimeAsync(debounce);

	expect(criteria().balance).toEqual({ min: 5, max: 9 });
});

test('typing survives another criterion changing during the debounce', async () => {
	const { screen, criteria, min } = await openRange();

	await typeAtEnd(min, '5');
	press(screen, 'Change tags');
	await settle();

	expect(criteria()).toMatchObject({ tags: ['Oslo'], balance: { min: 5 } });
	await expect.element(min).toHaveValue(5);
});

test('a pending write does not undo a reset that came later', async () => {
	const { screen, criteria, min } = await openRange();

	await typeAtEnd(min, '5');
	press(screen, 'Reset all');
	await settle();

	expect(criteria().balance).toEqual({});
	await expect.element(min).toHaveValue(null);
});

test('a pending write does not undo an outside change that came later', async () => {
	const { screen, criteria, min } = await openRange();

	await typeAtEnd(min, '5');
	press(screen, 'Outside balance');
	await settle();

	expect(criteria().balance).toEqual({ min: 7 });
	await expect.element(min).toHaveValue(7);
});

test('a pending write is kept when Escape closes the panel', async () => {
	const { screen, criteria, min } = await openRange();

	await typeAtEnd(min, '5');
	await userEvent.keyboard('{Escape}');

	expect(criteria().balance).toEqual({ min: 5 });
	await expect.element(screen.getByRole('region')).not.toBeInTheDocument();
});

test('inside a form, Enter does not submit and a form reset leaves the shown value in step', async () => {
	const { screen, criteria, min } = await openRange({ inForm: true });

	await typeAtEnd(min, '5');
	await userEvent.keyboard('{Enter}');
	press(screen, 'Reset form');
	await settle();

	await expect.element(screen.getByTestId('submits')).toHaveTextContent('0');
	expect(criteria().balance).toEqual({ min: 5 });
	await expect.element(min).toHaveValue(5);
});

test('typing survives an external page that arrives during the debounce', async () => {
	const query = accountQuery({ criteria: { ...accountQuery().criteria, city: 'Malmo' } });
	const answer = { items: [accounts[1]], total: 1, query };

	const collection = externalCollection({
		items: accounts.slice(0, 2),
		total: 3,
		query: accountQuery()
	});
	const screen = await render(FilterBar, {
		collection,
		criteria: ['balance'],
		debounce,
		'aria-label': 'Accounts'
	});
	const min = await openPanel(screen);

	collection.query.criteria.city = 'Malmo';
	flushSync();
	await typeAtEnd(min, '5');
	collection.reconcile(answer);
	flushSync();

	expect(collection.snapshot().criteria.balance).toEqual({});
	expect(collection.result.total).toBe(1);
	await settle();
	expect(collection.snapshot().criteria.balance).toEqual({ min: 5 });
	await expect.element(min).toHaveValue(5);
});
