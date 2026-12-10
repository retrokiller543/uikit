import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import Breadcrumbs from './Breadcrumbs.svelte';
import BreadcrumbsTestHost from './BreadcrumbsTestHost.svelte';
import { resolveCurrentId } from './validate.js';

const items = [
	{ id: 'home', label: 'Home', href: '/' },
	{ id: 'accounts', label: 'Accounts', href: '/accounts' },
	{ id: 'checking', label: 'Checking account' }
] as const;

test('renders a labelled nav with ordered-list, item and anchor semantics', async () => {
	const screen = await render(Breadcrumbs, {
		items,
		'aria-label': 'Breadcrumb',
		class: 'custom-breadcrumbs',
		'data-testid': 'root'
	});
	const navigation = screen.getByRole('navigation', { name: 'Breadcrumb' });

	expect(navigation.element().querySelector('nav > ol')).not.toBeNull();
	expect(screen.getByRole('listitem').all()).toHaveLength(3);
	await expect.element(navigation).toHaveClass('custom-breadcrumbs', { exact: true });
	await expect.element(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
	await expect
		.element(screen.getByRole('link', { name: 'Accounts' }))
		.toHaveAttribute('href', '/accounts');
	expect(screen.getByRole('link', { name: 'Checking account' }).query()).toBeNull();
	expectContract(navigation.element(), 'breadcrumbs', { ignore: ['data-testid'] });
});

test('can be named by a reference to visible text', async () => {
	const screen = await render(Breadcrumbs, { items, 'aria-labelledby': 'where' });

	await expect.element(screen.getByRole('navigation')).toHaveAttribute('aria-labelledby', 'where');
});

test('defaults the last item to current and keeps separators decorative', async () => {
	const screen = await render(Breadcrumbs, { items, 'aria-label': 'Breadcrumb' });
	const separators = screen.container.querySelectorAll('[data-ui-breadcrumbs-separator]');

	await expect
		.element(screen.getByText('Checking account'))
		.toHaveAttribute('aria-current', 'page');
	expect(screen.container.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
	expect(screen.container.querySelectorAll('[data-current]')).toHaveLength(1);
	expect(separators).toHaveLength(2);
	for (const separator of separators) expect(separator).toHaveAttribute('aria-hidden', 'true');
});

test('honors an explicit current link without changing its destination', async () => {
	const explicit = [
		{ id: 'home', label: 'Home', href: '/' },
		{ id: 'accounts', label: 'Accounts', href: '/accounts', current: true },
		{ id: 'checking', label: 'Checking account', href: '/accounts/checking' }
	] as const;
	const screen = await render(Breadcrumbs, { items: explicit, 'aria-label': 'Breadcrumb' });
	const current = screen.getByRole('link', { name: 'Accounts' });

	await expect.element(current).toHaveAttribute('href', '/accounts');
	await expect.element(current).toHaveAttribute('aria-current', 'page');
	await expect
		.element(screen.getByRole('link', { name: 'Checking account' }))
		.not.toHaveAttribute('aria-current');
	expect(screen.container.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
});

test('passes typed context to the snippets while keeping the list items and separators', async () => {
	const screen = await render(BreadcrumbsTestHost);
	const navigation = screen.getByTestId('root').element();
	const content = navigation.querySelector('[data-template-item="checking"]')!;
	const separator = navigation.querySelector('[data-template-separator="0"]')!;

	expect(content.closest('li')).toHaveAttribute('data-ui-breadcrumbs-item');
	expect(content.parentElement).toHaveAttribute('aria-current', 'page');
	expect(content).toHaveAttribute('data-kind', 'detail');
	expect(content).toHaveAttribute('data-index', '2');
	expect(content).toHaveAttribute('data-count', '3');
	expect(content).toHaveAttribute('data-is-current', 'true');
	expect(separator.closest('[aria-hidden="true"]')).not.toBeNull();
	expect(separator).toHaveAttribute('data-previous', 'home');
	expect(separator).toHaveAttribute('data-next', 'accounts');
	expect(navigation.querySelectorAll('[data-template-separator]')).toHaveLength(2);
	expectContract(navigation, 'breadcrumbs', {
		ignore: [
			'data-testid',
			'data-template-item',
			'data-kind',
			'data-index',
			'data-count',
			'data-is-current',
			'data-template-separator',
			'data-previous',
			'data-next'
		]
	});
});

test('rejects blank and duplicate item ids', async () => {
	const aria = { 'aria-label': 'Breadcrumb' };

	await expect(render(Breadcrumbs, { items: [{ id: ' ', label: 'A' }], ...aria })).rejects.toThrow(
		'Breadcrumbs item at index 0 must have a non-empty id.'
	);
	await expect(
		render(Breadcrumbs, {
			items: [
				{ id: 'home', label: 'A' },
				{ id: 'home', label: 'B' }
			],
			...aria
		})
	).rejects.toThrow('Breadcrumbs item id "home" must be unique.');
});

test('rejects more than one current item', async () => {
	await expect(
		render(Breadcrumbs, {
			items: [
				{ id: 'a', label: 'A', current: true },
				{ id: 'b', label: 'B', current: true }
			],
			'aria-label': 'Breadcrumb'
		})
	).rejects.toThrow('Breadcrumbs accepts at most one current item; received 2.');
});

test('resolves the current id, and none for an empty trail', () => {
	expect(resolveCurrentId([{ id: 'a' }, { id: 'b' }])).toBe('b');
	expect(resolveCurrentId([{ id: 'a', current: true }, { id: 'b' }])).toBe('a');
	expect(resolveCurrentId([])).toBeUndefined();
});
