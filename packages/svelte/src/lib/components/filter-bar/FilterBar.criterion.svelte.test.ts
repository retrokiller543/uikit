import type { ComponentProps } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import FilterBarCriterionHost from './FilterBarCriterionHost.svelte';

type Id = 'city' | 'tags' | 'balance' | 'loader' | 'window' | 'note';

async function open(id: Id, props: Partial<ComponentProps<typeof FilterBarCriterionHost>> = {}) {
	const screen = await render(FilterBarCriterionHost, { id, ...props });
	const criteria = () => JSON.parse(screen.getByTestId('criteria').element().textContent ?? '{}');

	return { screen, criteria };
}

async function openTrigger(screen: Awaited<ReturnType<typeof open>>['screen'], name: string) {
	const trigger = screen.getByRole('button', { name });

	await trigger.click();

	return trigger;
}

test('names the trigger and the panel by criterion and value, and keeps the contract', async () => {
	const { screen } = await open('city');
	const trigger = await openTrigger(screen, 'City: Any');

	const panel = screen.getByRole('region', { name: 'City: Any' });

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(panel).toBeVisible();
	await expect
		.element(screen.getByRole('button', { name: 'Any' }))
		.toHaveAttribute('aria-pressed', 'true');
	expectContract(panel.element(), 'filter-bar', { part: 'panel' });
});

test('the chip keeps its contract, with a clear button once the criterion is active', async () => {
	const { screen } = await open('city');
	const chip = () => screen.getByRole('button', { name: /^City/ }).element().parentElement!;

	expectContract(chip(), 'filter-bar', { part: 'criterion' });
	await expect.element(chip()).toHaveAttribute('data-kind', 'select');
	await expect.element(chip()).not.toHaveAttribute('data-active');
	await openTrigger(screen, 'City: Any');
	await screen.getByRole('button', { name: 'Oslo' }).click();

	await expect.element(chip()).toHaveAttribute('data-active');
	expectContract(chip(), 'filter-bar', { part: 'criterion' });
});

test('a single choice sets the value, closes the panel and returns focus to the trigger', async () => {
	const { screen, criteria } = await open('city');

	await openTrigger(screen, 'City: Any');
	await screen.getByRole('button', { name: 'Malmo' }).click();

	expect(criteria().city).toBe('Malmo');
	await expect.element(screen.getByRole('region')).not.toBeInTheDocument();
	expect(document.activeElement).toBe(
		screen.getByRole('button', { name: 'City: Malmo' }).element()
	);
	await expect
		.element(screen.getByRole('button', { name: 'City: Malmo' }))
		.toHaveAttribute('aria-expanded', 'false');
});

test('Any clears a single choice and the option in use is pressed', async () => {
	const { screen, criteria } = await open('city');

	await openTrigger(screen, 'City: Any');
	await screen.getByRole('button', { name: 'Oslo' }).click();
	await openTrigger(screen, 'City: Oslo');
	await expect
		.element(screen.getByRole('button', { name: 'Oslo', exact: true }))
		.toHaveAttribute('aria-pressed', 'true');
	await screen.getByRole('button', { name: 'Any' }).click();

	expect(criteria().city).toBeNull();
	await expect.element(screen.getByRole('button', { name: 'City: Any' })).toBeVisible();
});

test('Escape closes the panel and returns focus to the trigger', async () => {
	const { screen } = await open('city');
	const trigger = await openTrigger(screen, 'City: Any');

	await screen.getByRole('button', { name: 'Malmo' }).element().focus();
	await userEvent.keyboard('{Escape}');

	await expect.element(screen.getByRole('region')).not.toBeInTheDocument();
	expect(document.activeElement).toBe(trigger.element());
});

test('a distinct clear button moves focus to the trigger before it clears', async () => {
	const { screen, criteria } = await open('city');

	await openTrigger(screen, 'City: Any');
	await screen.getByRole('button', { name: 'Malmo' }).click();
	await expect.element(screen.getByRole('button', { name: 'Clear City' })).toBeVisible();
	screen.getByRole('button', { name: 'Clear City' }).element().focus();
	await userEvent.keyboard('{Enter}');

	expect(criteria().city).toBeNull();
	expect(document.activeElement).toBe(screen.getByRole('button', { name: 'City: Any' }).element());
	await expect.element(screen.getByRole('button', { name: 'Clear City' })).not.toBeInTheDocument();
});

test('a multiple select keeps the panel open and lists the chosen labels in option order', async () => {
	const { screen, criteria } = await open('tags');

	await openTrigger(screen, 'Tags: Any');
	await screen.getByRole('checkbox', { name: 'Oslo' }).click();
	await screen.getByRole('checkbox', { name: 'Stockholm' }).click();

	expect(criteria().tags).toEqual(['Stockholm', 'Oslo']);
	await expect.element(screen.getByRole('region', { name: 'Tags: Stockholm, Oslo' })).toBeVisible();
	await screen.getByRole('checkbox', { name: 'Oslo' }).click();
	expect(criteria().tags).toEqual(['Stockholm']);
});

test('an option-backed custom criterion keeps its scalar values', async () => {
	const { screen, criteria } = await open('loader');

	await openTrigger(screen, 'Loader: Any');
	await screen.getByRole('button', { name: 'CSV' }).click();

	expect(criteria().loader).toBe(2);
	await expect.element(screen.getByRole('button', { name: 'Loader: CSV' })).toBeVisible();
});

test('a custom criterion without options renders the snippet with set and reset', async () => {
	const { screen, criteria } = await open('window');

	await openTrigger(screen, 'Window: Any');
	await screen.getByRole('button', { name: 'Last 10 days' }).click();

	expect(criteria().window).toEqual({ days: 10 });
	await expect.element(screen.getByTestId('window')).toHaveTextContent('{"days":10}');
	await screen.getByRole('button', { name: 'Forget window' }).click();
	expect(criteria().window).toEqual({});
	await expect.element(screen.getByRole('button', { name: 'Window: Any' })).toBeVisible();
});

test('a half-open range writes only the side that was typed and says so in the name', async () => {
	const { screen, criteria } = await open('balance');

	await openTrigger(screen, 'Balance: Any');
	await screen.getByRole('spinbutton', { name: 'Min' }).fill('5');

	expect(criteria().balance).toEqual({ min: 5 });
	await expect.element(screen.getByRole('button', { name: 'Balance: 5 to Any' })).toBeVisible();
	await screen.getByRole('spinbutton', { name: 'Max' }).fill('9');
	expect(criteria().balance).toEqual({ min: 5, max: 9 });
	await screen.getByRole('spinbutton', { name: 'Min' }).clear();
	expect(criteria().balance).toEqual({ max: 9 });
});

test('inside a form, a multiple select stays as the query has it after the form resets', async () => {
	const { screen, criteria } = await open('tags', { inForm: true });

	await openTrigger(screen, 'Tags: Any');
	await screen.getByRole('checkbox', { name: 'Malmo' }).click();
	(screen.getByRole('button', { name: 'Reset form' }).element() as HTMLElement).click();
	await new Promise((resolve) => setTimeout(resolve, 50));

	expect(criteria().tags).toEqual(['Malmo']);
	await expect.element(screen.getByRole('checkbox', { name: 'Malmo' })).toBeChecked();
	await expect.element(screen.getByTestId('submits')).toHaveTextContent('0');
});

test('a custom value that is not a string, number or boolean leaves the name at the label', async () => {
	const { screen, criteria } = await open('window');

	await openTrigger(screen, 'Window: Any');
	await screen.getByRole('button', { name: 'Last 10 days' }).click();

	expect(criteria().window).toEqual({ days: 10 });
	await expect.element(screen.getByRole('button', { name: 'Window', exact: true })).toBeVisible();
});

test('an app names a custom value itself from the value it is given', async () => {
	const { screen } = await open('window', {
		labels: { value: (label, _text, { id, value }) => `${label} (${id}): ${JSON.stringify(value)}` }
	});

	await openTrigger(screen, 'Window (window): {}');
	await screen.getByRole('button', { name: 'Last 10 days' }).click();

	await expect
		.element(screen.getByRole('button', { name: 'Window (window): {"days":10}' }))
		.toBeVisible();
});

test('a custom string shows as the criterion value', async () => {
	const { screen } = await open('note');

	await openTrigger(screen, 'Note: Any');
	await screen.getByRole('button', { name: 'Say hi' }).click();

	await expect.element(screen.getByRole('button', { name: 'Note: hi' })).toBeVisible();
});

test("the range label names a half-open range in the app's own words", async () => {
	const { screen } = await open('balance', {
		labels: {
			range: (min, max) =>
				min === undefined ? `up to ${max}` : max === undefined ? `from ${min}` : `${min} to ${max}`
		}
	});

	await openTrigger(screen, 'Balance: Any');
	await screen.getByRole('spinbutton', { name: 'Max' }).fill('9');
	await expect.element(screen.getByRole('button', { name: 'Balance: up to 9' })).toBeVisible();
	await screen.getByRole('spinbutton', { name: 'Min' }).fill('5');
	await expect.element(screen.getByRole('button', { name: 'Balance: 5 to 9' })).toBeVisible();
	await screen.getByRole('spinbutton', { name: 'Max' }).clear();
	await expect.element(screen.getByRole('button', { name: 'Balance: from 5' })).toBeVisible();
});
