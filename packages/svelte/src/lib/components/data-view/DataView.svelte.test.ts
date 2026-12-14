import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	accountCollection,
	accounts,
	cleanupCollections,
	gatedLoader
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import DataViewTestHost from './DataViewTestHost.svelte';

afterEach(cleanupCollections);

const ignore = ['data-testid', 'data-layout-seen', 'data-extra'];

type Screen = Awaited<ReturnType<typeof render>>;

const view = (screen: Screen) => screen.getByTestId('view').element();
const list = (screen: Screen) => screen.getByRole('list', { name: 'Accounts' }).element();
const listitems = (screen: Screen) => [
	...list(screen).querySelectorAll('[data-ui-data-view-item]')
];
const names = (screen: Screen) =>
	listitems(screen).map((item) => item.querySelector('label')?.textContent?.trim());
const boxes = (screen: Screen) => listitems(screen).map((item) => item.getBoundingClientRect());

test('renders a list of keyed items with forwarded props and the contract', async () => {
	const screen = await render(DataViewTestHost, { style: 'width: 600px' });
	const items = listitems(screen);

	await expect.element(screen.getByTestId('view')).toHaveClass('consumer');
	await expect.element(screen.getByRole('list', { name: 'Accounts' })).toHaveClass('list');
	expect(view(screen)).toHaveAttribute('data-layout', 'list');
	expect(list(screen)).toHaveAttribute('data-layout', 'list');
	expect(view(screen)).toHaveAttribute('data-status', 'ready');
	expect(view(screen).querySelector('[data-ui-data-view-toggle]')).toBeNull();
	expect(items.map((item) => item.getAttribute('data-key'))).toEqual(['1', '2', '3']);
	expect(items.map((item) => item.getAttribute('aria-posinset'))).toEqual(['1', '2', '3']);
	expect(items.every((item) => item.getAttribute('aria-setsize') === '3')).toBe(true);
	expect(screen.getByTestId('context-2').element().textContent).toBe('1/3');
	expect(list(screen)).not.toHaveAttribute('aria-busy');
	expectContract(view(screen), 'data-view', { ignore });
});

test('the view keeps its own attributes over itemAttributes and listProps', async () => {
	const screen = await render(DataViewTestHost, { attributes: true });
	const first = listitems(screen)[0];

	expect(first).toHaveClass('extra');
	expect(first).toHaveAttribute('data-extra', '1-0');
	expect(first).toHaveAttribute('data-key', '1');
	expect(first).toHaveAttribute('aria-posinset', '1');
	expect(list(screen)).toHaveAttribute('data-layout', 'list');
	expectContract(view(screen), 'data-view', { ignore });
});

test('the toggle switches the layout, reports it and cannot be emptied', async () => {
	const onlayoutchange = vi.fn();
	const screen = await render(DataViewTestHost, { toggle: true, onlayoutchange });
	const grid = screen.getByRole('button', { name: 'Grid' });
	const toggle = screen.getByRole('group', { name: 'Layout' });

	await expect
		.element(screen.getByRole('button', { name: 'List' }))
		.toHaveAttribute('aria-pressed', 'true');
	expect(toggle.element().parentElement).toHaveAttribute('data-ui-data-view-toggle');
	await grid.click();
	await expect.element(grid).toHaveAttribute('aria-pressed', 'true');
	expect(view(screen)).toHaveAttribute('data-layout', 'grid');
	expect(list(screen)).toHaveAttribute('data-layout', 'grid');
	expect(screen.getByTestId('input-1').element()).toHaveAttribute('data-layout-seen', 'grid');
	expect(onlayoutchange).toHaveBeenCalledExactlyOnceWith({
		layout: 'grid',
		previousLayout: 'list'
	});
	await grid.click();
	await expect.element(grid).toHaveAttribute('aria-pressed', 'true');
	expect(onlayoutchange).toHaveBeenCalledTimes(1);
	expectContract(view(screen), 'data-view', { ignore });
});

test('a layout the app sets shows without onlayoutchange', async () => {
	const onlayoutchange = vi.fn();
	const screen = await render(DataViewTestHost, { toggle: true, onlayoutchange });

	await screen.rerender({ toggle: true, onlayoutchange, layout: 'grid' });
	await expect
		.element(screen.getByRole('button', { name: 'Grid' }))
		.toHaveAttribute('aria-pressed', 'true');
	expect(view(screen)).toHaveAttribute('data-layout', 'grid');
	expect(onlayoutchange).not.toHaveBeenCalled();
});

test('the toggle takes its names from labels', async () => {
	const screen = await render(DataViewTestHost, {
		toggle: true,
		labels: { toggle: 'View', list: 'Rows', grid: 'Tiles' }
	});

	await expect.element(screen.getByRole('group', { name: 'View' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Tiles' })).toBeVisible();
});

test('positions and counts run across pages', async () => {
	const collection = accountCollection({ kind: 'local', items: () => accounts });
	const screen = await render(DataViewTestHost, { collection });

	collection.query.page = 2;
	await expect.element(screen.getByTestId('context-3')).toHaveTextContent('0/3');
	expect(listitems(screen).map((item) => item.getAttribute('aria-posinset'))).toEqual(['3']);
	expect(listitems(screen)[0]).toHaveAttribute('aria-setsize', '3');
});

test('the empty item shows with the layout and only once the data is settled', async () => {
	const { loader, answer, fail } = gatedLoader();
	const collection = accountCollection(loader);
	const screen = await render(DataViewTestHost, { collection, customEmpty: true, toggle: true });
	const empty = () => view(screen).querySelector('[data-ui-data-view-empty]');

	await expect.element(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
	expect(view(screen)).toHaveAttribute('data-status', 'loading');
	expect(empty()).toBeNull();
	expectContract(view(screen), 'data-view', { ignore });
	await answer(0, { items: [], total: 0 });
	await expect.element(screen.getByRole('list')).not.toHaveAttribute('aria-busy');
	expect(empty()).toHaveAttribute('role', 'listitem');
	expect(empty()?.parentElement).toBe(list(screen));
	await expect.element(screen.getByText('Nothing in list')).toBeVisible();
	await screen.getByRole('button', { name: 'Grid' }).click();
	await expect.element(screen.getByText('Nothing in grid')).toBeVisible();
	expectContract(view(screen), 'data-view', { ignore });
	collection.refresh();
	await fail(1, new Error('down'));
	expect(view(screen)).toHaveAttribute('data-status', 'error');
	expect(empty()).toBeNull();
});

test('the empty item shows the label text by default', async () => {
	const screen = await render(DataViewTestHost, { items: [], labels: { empty: 'Nothing' } });

	await expect.element(screen.getByRole('listitem')).toHaveTextContent('Nothing');
	expectContract(view(screen), 'data-view', { ignore });
});

test('the placeholder is a template of the list while the data loads', async () => {
	const { loader } = gatedLoader();
	const collection = accountCollection(loader);
	const screen = await render(DataViewTestHost, { collection, withPlaceholder: true });
	const template = list(screen).querySelector<HTMLTemplateElement>(
		':scope > template[data-ui-skeleton-template]'
	);

	expect(template?.content.textContent).toBe('Loading');
	expect(screen.getByTestId('placeholder').elements()).toHaveLength(0);
	expectContract(view(screen), 'data-view', { ignore });
});

test('a list with the skeleton attached while loading is not left aria-busy when ready', async () => {
	const { loader, answer } = gatedLoader();
	const collection = accountCollection(loader, { pageSize: 3 });
	const screen = await render(DataViewTestHost, {
		collection,
		withPlaceholder: true,
		skeletonList: true
	});

	await expect
		.element(screen.getByRole('list', { name: 'Accounts' }))
		.toHaveAttribute('aria-busy', 'true');
	await answer(0, { items: accounts, total: 3 });

	await expect.poll(() => names(screen)).toEqual(['Household', 'Travel', 'Savings']);
	expect(list(screen)).not.toHaveAttribute('aria-busy');
});

test('items keep their element and typed text when the order or the layout changes', async () => {
	const screen = await render(DataViewTestHost, { toggle: true });
	const input = screen.getByTestId('input-2');
	const element = input.element() as HTMLInputElement;

	await input.fill('draft');
	await screen.rerender({ toggle: true, items: [...accounts].reverse() });
	expect(names(screen)).toEqual(['Savings', 'Travel', 'Household']);
	expect(input.element()).toBe(element);
	await screen.getByRole('button', { name: 'Grid' }).click();
	expect(input.element()).toBe(element);
	expect(element.value).toBe('draft');
});

test('the list lays items out in one column with no theme', async () => {
	const screen = await render(DataViewTestHost, { style: 'width: 600px' });
	const [first, second, third] = boxes(screen);

	expect(getComputedStyle(list(screen)).display).toBe('flex');
	expect(second.top).toBeGreaterThanOrEqual(first.bottom);
	expect(third.top).toBeGreaterThanOrEqual(second.bottom);
	expect(second.left).toBe(first.left);
});

test.each([
	[600, 2],
	[200, 1]
])('a grid %ipx wide lays items out in %i columns with no theme', async (width, columns) => {
	const screen = await render(DataViewTestHost, { layout: 'grid', style: `width: ${width}px` });
	const tops = new Set(boxes(screen).map((box) => box.top));

	expect(getComputedStyle(list(screen)).display).toBe('grid');
	expect(tops.size).toBe(Math.ceil(3 / columns));
});
