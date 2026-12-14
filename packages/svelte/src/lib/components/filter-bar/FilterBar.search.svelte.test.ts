import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import FilterBarSearchHost from './FilterBarSearchHost.svelte';

afterEach(() => vi.useRealTimers());

async function renderSearch(props: Parameters<typeof render<typeof FilterBarSearchHost>>[1] = {}) {
	const screen = await render(FilterBarSearchHost, props);

	return {
		screen,
		field: screen.getByRole('searchbox', { name: 'Search' }),
		query: screen.getByTestId('query')
	};
}

test('is a searchbox named by the criterion with its contract, and writes at once by default', async () => {
	const { screen, field, query } = await renderSearch();

	expectContract(field.element(), 'filter-bar', { part: 'search', with: ['input'] });
	await userEvent.type(field, 'sav');

	await expect.element(query).toHaveTextContent('sav');
	await expect.element(screen.getByTestId('results')).toHaveTextContent('1');
});

test('writes the text once, after the debounce', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, query } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	await vi.advanceTimersByTimeAsync(299);
	await expect.element(query).toHaveTextContent('');

	await vi.advanceTimersByTimeAsync(1);
	await expect.element(query).toHaveTextContent('sav');
	await expect.element(field).toHaveValue('sav');
});

test('Enter writes at once and does not submit a form', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, query } = await renderSearch({ debounce: 300, inForm: true });

	await userEvent.type(field, 'sav{Enter}');

	await expect.element(query).toHaveTextContent('sav');
	await expect.element(screen.getByTestId('submits')).toHaveTextContent('0');
});

test('takes a value written from outside, and a reset, and drops the pending text', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, query } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	await screen.getByRole('button', { name: 'Set outside' }).click();
	await expect.element(field).toHaveValue('outside');

	await vi.advanceTimersByTimeAsync(1000);
	await expect.element(query).toHaveTextContent('outside');
	await expect.element(field).toHaveValue('outside');

	await userEvent.type(field, 'x');
	await screen.getByRole('button', { name: 'Reset criteria' }).click();
	await vi.advanceTimersByTimeAsync(1000);
	await expect.element(field).toHaveValue('');
	await expect.element(query).toHaveTextContent('');
});

test('keeps the text typed while another criterion changes during the debounce', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, query } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	await screen.getByRole('button', { name: 'Set city' }).click();
	await expect.element(field).toHaveValue('sav');

	await vi.advanceTimersByTimeAsync(300);
	await expect.element(query).toHaveTextContent('sav');
	await expect.element(field).toHaveValue('sav');
});

test('starts from the query text, and a form reset leaves the field and the query alone', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, query } = await renderSearch({
		debounce: 100,
		inForm: true,
		initial: 'tra'
	});

	await expect.element(field).toHaveValue('tra');
	await userEvent.type(field, 'v');
	await vi.advanceTimersByTimeAsync(100);
	await expect.element(query).toHaveTextContent('trav');

	await screen.getByRole('button', { name: 'Reset form' }).click();
	await vi.advanceTimersByTimeAsync(100);
	await expect.element(field).toHaveValue('trav');
	await expect.element(query).toHaveTextContent('trav');
});

test('a click on Reset within the debounce leaves the field and the query empty', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, query } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'abc');
	await screen.getByRole('button', { name: 'Reset criteria' }).click();
	await vi.advanceTimersByTimeAsync(1000);

	await expect.element(field).toHaveValue('');
	await expect.element(query).toHaveTextContent('');
});

test('leaving the field with Tab writes the text at once', async () => {
	const { field, query } = await renderSearch({ debounce: 60_000 });

	await userEvent.type(field, 'sav');
	await userEvent.tab();

	await expect.element(query).toHaveTextContent('sav');
});

test('a blur of the whole window keeps waiting for the debounce', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, query } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	field.element().dispatchEvent(new FocusEvent('blur'));
	await Promise.resolve();

	expect(document.activeElement).toBe(field.element());
	await expect.element(query).toHaveTextContent('');
	await vi.advanceTimersByTimeAsync(300);
	await expect.element(query).toHaveTextContent('sav');
});

test('Enter that confirms an input composition neither writes nor is prevented', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, query } = await renderSearch({ debounce: 300 });
	const keydown = new KeyboardEvent('keydown', {
		key: 'Enter',
		isComposing: true,
		bubbles: true,
		cancelable: true
	});

	await userEvent.type(field, 'sav');
	field.element().dispatchEvent(keydown);

	expect(keydown.defaultPrevented).toBe(false);
	await expect.element(query).toHaveTextContent('');
});

test('removing the field with pending text writes nothing, even if the browser blurs it', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, query } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	await screen.rerender({ debounce: 300, shown: false });
	await vi.advanceTimersByTimeAsync(1000);

	await expect.element(query).toHaveTextContent('');
});
