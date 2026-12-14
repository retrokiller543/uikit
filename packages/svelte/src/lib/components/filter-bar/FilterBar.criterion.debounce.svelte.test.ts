import { flushSync } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountQuery,
	accounts,
	cleanupCollections,
	externalCollection
} from '../../test/collection-fixtures.svelte.js';
import FilterBar from './FilterBar.svelte';
import FilterBarCriterionHost from './FilterBarCriterionHost.svelte';

const debounce = 150;

afterEach(cleanupCollections);

async function openRange(props: { inForm?: boolean } = {}) {
	const screen = await render(FilterBarCriterionHost, { id: 'balance', debounce, ...props });
	const criteria = () => JSON.parse(screen.getByTestId('criteria').element().textContent ?? '{}');

	await screen.getByRole('button', { name: 'Balance: Any' }).click();

	return { screen, criteria, min: screen.getByRole('spinbutton', { name: 'Min' }) };
}

function press(screen: Awaited<ReturnType<typeof openRange>>['screen'], name: string) {
	(screen.getByRole('button', { name }).element() as HTMLElement).click();
}

const settle = () => new Promise((resolve) => setTimeout(resolve, debounce * 2));

test('a range is written after the debounce, not before', async () => {
	const { criteria, min } = await openRange();

	await min.fill('5');
	expect(criteria().balance).toEqual({});
	await expect.poll(() => criteria().balance).toEqual({ min: 5 });
});

// The open panel covers the host buttons, so the tests press them without the pointer.
test('Min and Max typed within one debounce are both written', async () => {
	const { screen, criteria, min } = await openRange();

	await min.fill('5');
	await screen.getByRole('spinbutton', { name: 'Max' }).fill('9');
	await expect.poll(() => criteria().balance).toEqual({ min: 5, max: 9 });
});

test('typing survives another criterion changing during the debounce', async () => {
	const { screen, criteria, min } = await openRange();

	await min.fill('5');
	press(screen, 'Change tags');
	await settle();

	expect(criteria()).toMatchObject({ tags: ['Oslo'], balance: { min: 5 } });
	await expect.element(min).toHaveValue(5);
});

test('a pending write does not undo a reset that came later', async () => {
	const { screen, criteria, min } = await openRange();

	await min.fill('5');
	press(screen, 'Reset all');
	await settle();

	expect(criteria().balance).toEqual({});
	await expect.element(min).toHaveValue(null);
});

test('a pending write does not undo an outside change that came later', async () => {
	const { screen, criteria, min } = await openRange();

	await min.fill('5');
	press(screen, 'Outside balance');
	await settle();

	expect(criteria().balance).toEqual({ min: 7 });
	await expect.element(min).toHaveValue(7);
});

test('a pending write is kept when Escape closes the panel', async () => {
	const { screen, criteria, min } = await openRange();

	await min.fill('5');
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByRole('region')).not.toBeInTheDocument();
	expect(criteria().balance).toEqual({ min: 5 });
});

test('inside a form, Enter does not submit and a form reset leaves the shown value in step', async () => {
	const { screen, criteria, min } = await openRange({ inForm: true });

	await min.fill('5');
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
	const min = screen.getByRole('spinbutton', { name: 'Min' });

	await screen.getByRole('button', { name: 'Balance: Any' }).click();
	collection.query.criteria.city = 'Malmo';
	flushSync();
	await min.fill('5');
	collection.reconcile(answer);
	flushSync();

	expect(collection.snapshot().criteria.balance).toEqual({});
	expect(collection.result.total).toBe(1);
	await expect.poll(() => collection.snapshot().criteria.balance).toEqual({ min: 5 });
	await expect.element(min).toHaveValue(5);
});
