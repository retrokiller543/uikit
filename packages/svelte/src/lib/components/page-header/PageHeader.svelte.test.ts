import { createRawSnippet } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import PageHeader from './PageHeader.svelte';
import PageHeaderTestHost from './PageHeaderTestHost.svelte';

const ignore = ['data-testid'];

test('renders every part in a header and keeps to its contract, nested breadcrumbs included', async () => {
	const screen = await render(PageHeaderTestHost);
	const root = screen.getByTestId('root');

	expect(root.element().tagName).toBe('HEADER');
	await expect.element(root).toHaveAttribute('id', 'header');
	await expect.element(root).toHaveClass('custom-header', { exact: true });
	await expect
		.element(screen.getByRole('navigation', { name: 'Page location' }))
		.toBeInTheDocument();
	await expect.element(screen.getByText('Banking')).toBeInTheDocument();
	await expect.element(screen.getByText('Everyday spending.')).toBeInTheDocument();
	await expect.element(screen.getByText('Updated today')).toBeInTheDocument();
	expectContract(root.element(), 'page-header', { ignore });
});

test('the title comes before the actions in the document, so reading and tabbing reach it first', async () => {
	const screen = await render(PageHeaderTestHost);
	const root = screen.getByTestId('root').element();
	const title = screen.getByRole('heading', { level: 1 }).element();
	const action = screen.getByRole('button', { name: 'Export' }).element();
	const order = ['breadcrumbs', 'eyebrow', 'title', 'description', 'metadata', 'actions'].map(
		(part) => root.querySelector(`[data-ui-page-header-${part}]`)!
	);

	expect(title.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	order.slice(1).forEach((part, index) => {
		expect(
			order[index].compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING
		).toBeTruthy();
	});
	expect(root.querySelector('[data-ui-page-header-title]')).toContainElement(title);
});

test('only the title is required: other parts are not rendered without their snippet', async () => {
	const title = createRawSnippet(() => ({ render: () => '<h2>Settings</h2>' }));
	const screen = await render(PageHeader, { title, 'data-testid': 'root' });
	const root = screen.getByTestId('root').element();

	await expect.element(screen.getByRole('heading', { level: 2, name: 'Settings' })).toBeVisible();
	for (const part of ['breadcrumbs', 'eyebrow', 'description', 'metadata', 'actions']) {
		expect(root.querySelector(`[data-ui-page-header-${part}]`)).toBeNull();
	}
	expectContract(root, 'page-header', { ignore });
});
