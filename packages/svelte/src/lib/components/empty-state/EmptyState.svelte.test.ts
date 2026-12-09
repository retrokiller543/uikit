import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import EmptyStateTestHost from './EmptyStateTestHost.svelte';

const ignore = ['data-attached'];
const emptyState = (screen: { container: Element }) =>
	screen.container.querySelector<HTMLElement>('[data-ui-empty-state]')!;

test('renders a consumer-level heading with the optional parts', async () => {
	const screen = await render(EmptyStateTestHost);
	const element = emptyState(screen);

	await expect
		.element(screen.getByRole('heading', { level: 2, name: 'No transactions yet' }))
		.toBeInTheDocument();
	expect(element.querySelector('[data-ui-empty-state-description]')).toHaveTextContent(
		'Import a statement or add your first transaction.'
	);
	expect(element.querySelector('[data-ui-empty-state-illustration] svg')).toHaveAttribute(
		'aria-hidden',
		'true'
	);
	expect(element.querySelector('[data-ui-empty-state-illustration]')).toHaveAttribute(
		'aria-hidden',
		'true'
	);
	const actions = element.querySelector('[data-ui-empty-state-actions]');

	expect(actions).toContainElement(
		screen.getByRole('button', { name: 'Add transaction' }).element()
	);
	expect(actions).toContainElement(
		screen.getByRole('link', { name: 'Import statement' }).element()
	);
	expectContract(element, 'empty-state', { ignore });
});

test('renders the title heading at the requested level', async () => {
	const screen = await render(EmptyStateTestHost, { headingLevel: 5 });
	const heading = emptyState(screen).querySelector('[data-ui-empty-state-title]')!;

	expect(heading.tagName).toBe('H5');
	await expect
		.element(screen.getByRole('heading', { level: 5, name: 'No transactions yet' }))
		.toBeInTheDocument();
});

test('adds no landmark, status or live-region semantics', async () => {
	const screen = await render(EmptyStateTestHost);
	const element = emptyState(screen);

	expect(element).not.toHaveAttribute('role');
	expect(element).not.toHaveAttribute('aria-live');
	expect(element).not.toHaveAttribute('aria-atomic');
	expect(screen.container.querySelector('[role], [aria-live]')).toBeNull();
});

test('renders only the title when the optional snippets are omitted', async () => {
	const screen = await render(EmptyStateTestHost, { full: false });
	const element = emptyState(screen);

	expect(element.querySelector('[data-ui-empty-state-title]')).toHaveTextContent(
		'No transactions yet'
	);
	expect(element.querySelector('[data-ui-empty-state-description]')).toBeNull();
	expect(element.querySelector('[data-ui-empty-state-illustration]')).toBeNull();
	expect(element.querySelector('[data-ui-empty-state-actions]')).toBeNull();
	expectContract(element, 'empty-state', { ignore });
});

test('adds and removes the optional parts when the parent changes them', async () => {
	const screen = await render(EmptyStateTestHost, { full: false });
	const element = emptyState(screen);

	await screen.rerender({ full: true });

	expect(emptyState(screen)).toBe(element);
	expect(element.querySelector('[data-ui-empty-state-actions]')).not.toBeNull();

	await screen.rerender({ full: false });

	expect(element.querySelector('[data-ui-empty-state-actions]')).toBeNull();
});

test('forwards class, attributes and attachments to the root', async () => {
	const onattach = vi.fn();
	const screen = await render(EmptyStateTestHost, { onattach });
	const element = emptyState(screen);

	expect(element).toHaveAttribute('id', 'transaction-empty-state');
	expect(element).toHaveAttribute('data-attached', '');
	expect(element).toHaveClass('consumer-empty-state', { exact: true });
	expect(onattach).toHaveBeenCalledWith(element);
});
