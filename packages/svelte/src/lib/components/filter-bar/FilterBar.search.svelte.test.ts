import { flushSync } from 'svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import FilterBarSearchHost from './FilterBarSearchHost.svelte';

afterEach(() => vi.useRealTimers());

/**
 * Renders the search host. With fake timers, check what is pending with `written` and `typed`: each
 * failed try of `expect.element` advances the fake clock by 50 ms, which can run the pending write.
 * `press` clicks without the pointer, so focus stays in the field.
 */
async function renderSearch(props: Parameters<typeof render<typeof FilterBarSearchHost>>[1] = {}) {
	const screen = await render(FilterBarSearchHost, props);

	const field = screen.getByRole('searchbox', { name: 'Search' });
	const query = screen.getByTestId('query');

	return {
		screen,
		field,
		query,
		press: (name: string) =>
			(screen.getByRole('button', { name }).element() as HTMLElement).click(),
		/** The query's text now. */
		written: () => {
			flushSync();

			return query.element().textContent;
		},
		/** The field's text now. */
		typed: () => {
			flushSync();

			return (field.element() as HTMLInputElement).value;
		}
	};
}

test('is a searchbox named by the criterion, and writes at once by default', async () => {
	const { screen, field, query } = await renderSearch();

	expectContract(field.element(), 'input');
	await userEvent.type(field, 'sav');

	await expect.element(query).toHaveTextContent('sav');
	await expect.element(screen.getByTestId('results')).toHaveTextContent('1');
});

test('writes the text once, after the debounce', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, written, typed } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	await vi.advanceTimersByTimeAsync(299);
	expect(written()).toBe('');

	await vi.advanceTimersByTimeAsync(1);
	expect(written()).toBe('sav');
	expect(typed()).toBe('sav');
});

test('Enter writes at once and does not submit a form', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, written } = await renderSearch({ debounce: 300, inForm: true });

	await userEvent.type(field, 'sav{Enter}');

	expect(written()).toBe('sav');
	await expect.element(screen.getByTestId('submits')).toHaveTextContent('0');
});

test('takes a value written from outside, and a reset, and drops the pending text', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, press, written, typed } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	expect(written()).toBe('');
	press('Set outside');
	expect(typed()).toBe('outside');

	await vi.advanceTimersByTimeAsync(1000);
	expect(written()).toBe('outside');
	expect(typed()).toBe('outside');

	await userEvent.type(field, 'x');
	expect(typed()).toBe('outsidex');
	expect(written()).toBe('outside');
	press('Reset criteria');
	await vi.advanceTimersByTimeAsync(1000);
	expect(typed()).toBe('');
	expect(written()).toBe('');
	expect(document.activeElement).toBe(field.element());
});

test('keeps the text typed while another criterion changes during the debounce', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, press, written, typed } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	press('Set city');
	expect(typed()).toBe('sav');
	expect(written()).toBe('');
	expect(screen.getByTestId('results').element().textContent).toBe('1');

	await vi.advanceTimersByTimeAsync(300);
	expect(written()).toBe('sav');
	expect(typed()).toBe('sav');
});

test('starts from the query text, and a form reset leaves the field and the query alone', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, written, typed } = await renderSearch({
		debounce: 100,
		inForm: true,
		initial: 'tra'
	});

	expect(typed()).toBe('tra');
	await userEvent.type(field, 'v');
	expect(written()).toBe('tra');
	await vi.advanceTimersByTimeAsync(100);
	expect(written()).toBe('trav');

	await screen.getByRole('button', { name: 'Reset form' }).click();
	await vi.advanceTimersByTimeAsync(100);
	expect(typed()).toBe('trav');
	expect(written()).toBe('trav');
});

test('a click on Reset within the debounce leaves the field and the query empty', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, written, typed } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'abc');
	await screen.getByRole('button', { name: 'Reset criteria' }).click();
	await vi.advanceTimersByTimeAsync(1000);

	expect(typed()).toBe('');
	expect(written()).toBe('');
});

test('leaving the field with Tab writes the text at once', async () => {
	const { field, query } = await renderSearch({ debounce: 60_000 });

	await userEvent.type(field, 'sav');
	await userEvent.tab();

	await expect.element(query).toHaveTextContent('sav');
});

test('a blur of the whole window keeps waiting for the debounce', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, written } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	field.element().dispatchEvent(new FocusEvent('blur'));
	await Promise.resolve();

	expect(document.activeElement).toBe(field.element());
	expect(written()).toBe('');
	await vi.advanceTimersByTimeAsync(300);
	expect(written()).toBe('sav');
});

test('Enter that confirms an input composition neither writes nor is prevented', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { field, written } = await renderSearch({ debounce: 300 });
	const keydown = new KeyboardEvent('keydown', {
		key: 'Enter',
		isComposing: true,
		bubbles: true,
		cancelable: true
	});

	await userEvent.type(field, 'sav');
	field.element().dispatchEvent(keydown);

	expect(keydown.defaultPrevented).toBe(false);
	expect(written()).toBe('');
});

test('removing the field with pending text writes nothing, even if the browser blurs it', async () => {
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	const { screen, field, written } = await renderSearch({ debounce: 300 });

	await userEvent.type(field, 'sav');
	expect(written()).toBe('');
	await screen.rerender({ debounce: 300, shown: false });
	await vi.advanceTimersByTimeAsync(1000);

	expect(written()).toBe('');
});
