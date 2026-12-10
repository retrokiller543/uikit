import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import QueryStateTestHost from './QueryStateTestHost.svelte';

const ignore = ['data-testid'];

function region(): HTMLElement {
	return document.querySelector<HTMLElement>('[data-ui-query-state]')!;
}

function announcement(): HTMLElement {
	return document.querySelector<HTMLElement>('[data-ui-query-state-announcement]')!;
}

test('is a named region that keeps its name and class across every state', async () => {
	const screen = await render(QueryStateTestHost);
	const root = screen.getByRole('region', { name: 'Account import' });

	await expect.element(root).toHaveClass('custom-region');
	for (const next of ['initial', 'pending', 'ready', 'refreshing', 'empty', 'error'] as const) {
		await screen.getByRole('button', { name: next, exact: true }).click();
		await expect.element(root).toHaveAttribute('data-state', next);
		expect(region()).toHaveAttribute('aria-label', 'Account import');
		expectContract(region(), 'query-state', { ignore });
	}
});

test('shows the ready content and nothing else when ready', async () => {
	await render(QueryStateTestHost, { initial: 'ready' });

	expect(region()).toHaveAttribute('aria-busy', 'false');
	expect(region().querySelector('[data-ui-query-state-content]')).toHaveTextContent(
		'Imported accounts.'
	);
	expect(region().querySelector('[data-ui-query-state-pending]')).toBeNull();
});

test('pending is busy, hidden and inert, and receives the requested geometry', async () => {
	await render(QueryStateTestHost, {
		initial: 'pending',
		pendingKind: 'cards',
		pendingCount: 4.9
	});
	const pending = region().querySelector<HTMLElement>('[data-ui-query-state-pending]')!;

	expect(region()).toHaveAttribute('aria-busy', 'true');
	expect(pending).toHaveAttribute('aria-hidden', 'true');
	expect(pending.inert).toBe(true);
	expect(pending.querySelector('[data-testid="pending"]')).toHaveTextContent('cards x4');
	expect(region().querySelector('[data-ui-query-state-content]')).toBeNull();
});

test('pending defaults to three rows and clamps the count to one', async () => {
	const screen = await render(QueryStateTestHost, { initial: 'pending' });

	await expect.element(screen.getByTestId('pending')).toHaveTextContent('rows x3');
	await screen.rerender({ initial: 'pending', pendingCount: 0 });
	await expect.element(screen.getByTestId('pending')).toHaveTextContent('rows x1');
});

test('initial shows the pending template and is busy', async () => {
	await render(QueryStateTestHost, { initial: 'initial' });

	expect(region()).toHaveAttribute('aria-busy', 'true');
	expect(region().querySelector('[data-ui-query-state-pending]')).not.toBeNull();
});

test('refreshing swaps content for the pending template unless stale content is retained', async () => {
	const screen = await render(QueryStateTestHost);

	await screen.getByRole('button', { name: 'refreshing', exact: true }).click();

	expect(region()).toHaveAttribute('aria-busy', 'true');
	expect(region().querySelector('[data-ui-query-state-content]')).toBeNull();
	expect(region().querySelector('[data-ui-query-state-pending]')).not.toBeNull();
});

test('retainStale keeps the content mounted with its state through a refresh', async () => {
	const screen = await render(QueryStateTestHost, { retainStale: true });
	const draft = screen.getByRole('textbox', { name: 'Draft' });

	await draft.fill('kept');
	await screen.getByRole('button', { name: 'refreshing', exact: true }).click();

	expect(region()).toHaveAttribute('aria-busy', 'true');
	expect(region().querySelector('[data-ui-query-state-pending]')).toBeNull();
	expect(region().querySelector('[data-ui-query-state-refreshing]')).toHaveAttribute(
		'aria-hidden',
		'true'
	);
	await expect.element(draft).toHaveValue('kept');

	await screen.getByRole('button', { name: 'ready', exact: true }).click();
	await expect.element(draft).toHaveValue('kept');
});

test('retainStale toggling after mount takes effect', async () => {
	const screen = await render(QueryStateTestHost, { initial: 'refreshing' });

	expect(region().querySelector('[data-ui-query-state-content]')).toBeNull();
	await screen.rerender({ initial: 'refreshing', retainStale: true });
	expect(region().querySelector('[data-ui-query-state-content]')).not.toBeNull();
});

test('empty and error show their own snippets', async () => {
	const screen = await render(QueryStateTestHost);

	await screen.getByRole('button', { name: 'empty', exact: true }).click();
	expect(region().querySelector('[data-ui-query-state-empty]')).toHaveTextContent('No accounts.');
	expect(region()).toHaveAttribute('aria-busy', 'false');

	await screen.getByRole('button', { name: 'error', exact: true }).click();
	expect(region().querySelector('[data-ui-query-state-error] p')).toHaveTextContent(
		'Unable to import this statement.'
	);
});

test('retry is a native button that calls onretry and can be renamed or left out', async () => {
	const screen = await render(QueryStateTestHost, { initial: 'error' });
	const retry = screen.getByRole('button', { name: 'Try again' });

	expect(retry.element()).toBeInstanceOf(HTMLButtonElement);
	expect(retry.element()).toHaveAttribute('type', 'button');
	await retry.click();
	await retry.click();
	await expect.element(screen.container.querySelector('output')!).toHaveTextContent('2');

	await screen.rerender({ initial: 'error', retryLabel: 'Retry import' });
	await expect.element(screen.getByRole('button', { name: 'Retry import' })).toBeVisible();

	await screen.rerender({ initial: 'error', withRetry: false });
	expect(region().querySelector('[data-ui-query-state-retry]')).toBeNull();
});

test('announces politely on error and on completion, from a region mounted beforehand', async () => {
	const screen = await render(QueryStateTestHost);
	const live = announcement();

	expect(live).toHaveAttribute('aria-live', 'polite');
	expect(live).toHaveAttribute('aria-atomic', 'true');
	expect(region().contains(live)).toBe(false);
	expect(live).toHaveTextContent('Import complete');

	await screen.getByRole('button', { name: 'pending', exact: true }).click();
	expect(announcement()).toBe(live);
	expect(live).toHaveTextContent('');

	await screen.getByRole('button', { name: 'error', exact: true }).click();
	expect(announcement()).toBe(live);
	expect(live).toHaveTextContent('Import failed');

	await screen.getByRole('button', { name: 'ready', exact: true }).click();
	expect(live).toHaveTextContent('Import complete');
	await screen.getByRole('button', { name: 'pending', exact: true }).click();
	await screen.getByRole('button', { name: 'empty', exact: true }).click();
	expect(live).toHaveTextContent('Import complete');
	expect(live.getBoundingClientRect().width).toBeLessThanOrEqual(1);
});

test('survives a bound undefined optional prop', async () => {
	await render(QueryStateTestHost, { initial: 'ready', pendingKind: undefined });
	expect(region()).toHaveAttribute('data-state', 'ready');
});

test('without a name it is a plain busy-aware div, not a landmark', async () => {
	const screen = await render(QueryStateTestHost, { named: false, initial: 'pending' });

	expect(region()).not.toHaveAttribute('role');
	expect(region()).not.toHaveAttribute('aria-label');
	expect(region()).toHaveAttribute('aria-busy', 'true');
	expect(screen.getByRole('region').all()).toHaveLength(0);
	expectContract(region(), 'query-state', { ignore });
});

test('a retry that had focus hands it to the region when the button unmounts', async () => {
	const screen = await render(QueryStateTestHost, { initial: 'error', retryTo: 'pending' });
	const retry = screen.getByRole('button', { name: 'Try again' });

	await retry.click();

	await expect.element(screen.getByTestId('pending')).toBeInTheDocument();
	expect(region()).toHaveAttribute('tabindex', '-1');
	expect(document.activeElement).toBe(region());
});

test('focus is left alone when the retry button did not have it', async () => {
	const screen = await render(QueryStateTestHost, { initial: 'error', retryTo: 'pending' });
	const toReady = screen.getByRole('button', { name: 'ready', exact: true });

	// Activate retry without focusing it, then move focus to another control before the state changes.
	screen
		.getByRole('button', { name: 'Try again' })
		.element()
		.dispatchEvent(new MouseEvent('click', { bubbles: true }));
	(toReady.element() as HTMLElement).focus();

	await expect.element(screen.getByTestId('pending')).toBeInTheDocument();
	expect(document.activeElement).toBe(toReady.element());
});
