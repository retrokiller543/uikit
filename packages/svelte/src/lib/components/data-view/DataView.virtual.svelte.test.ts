import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import {
	accountCollection,
	cleanupCollections,
	externalCollection,
	accountQuery,
	gatedLoader,
	manyAccounts
} from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import { handleElement, ignore as reorderIgnore, view } from '../../test/data-view-fixtures.js';
import { expectNoReportedErrors } from '../../test/reported-errors.js';
import {
	control,
	expectIds,
	idsOf,
	isFree,
	items,
	itemOf,
	listOf,
	renderVirtual,
	scrollTo,
	sizesDelivered,
	smallVirtualizer,
	spacerOf,
	span,
	topOf
} from '../../test/virtual-fixtures.js';
import { createVirtualizer } from '../../virtual/virtualizer.js';
import DataViewVirtualHost from './DataViewVirtualHost.svelte';

const ignore = [...reorderIgnore, 'data-testid'];

expectNoReportedErrors();

afterEach(cleanupCollections);

describe('the range', () => {
	test('follows the scroll position, with real positions, counts and spacers', async () => {
		const screen = await renderVirtual();

		await expectIds(screen, span(0, 4));
		expect(listOf(screen)).toHaveAttribute('data-virtual');
		expect(spacerOf(screen, 'before')).toBeUndefined();
		expect(spacerOf(screen, 'after')).toBe(295 * 20);

		await scrollTo(screen, 2000, span(100, 104));

		expect(topOf(screen, 100)).toBe(0);
		expect(spacerOf(screen, 'before')).toBe(2000);
		expect(itemOf(screen, 100)).toHaveAttribute('aria-posinset', '101');
		expect(itemOf(screen, 100)).toHaveAttribute('aria-setsize', '300');
		expect(screen.getByTestId('context-100').element()).toHaveTextContent('100/300');
		expect(listOf(screen).scrollHeight).toBe(6000);
		expectContract(view(screen), 'data-view', { ignore });
	});

	test('keeps the spacers of omitted rows that have no height', async () => {
		const flat = (id: number) => (id === 0 || id === 299 ? 0 : 20);
		const screen = await renderVirtual({
			itemHeight: flat,
			virtualizer: smallVirtualizer({ estimateSize: (index) => flat(index) })
		});

		await scrollTo(screen, 20, span(1, 5));
		expect(spacerOf(screen, 'before')).toBe(0);

		await scrollTo(screen, 5860, span(294, 298));
		expect(spacerOf(screen, 'after')).toBe(0);
	});

	test('keeps the between spacer of a single omitted row that has no height', async () => {
		const flat = (id: number) => (id === 102 ? 0 : 20);
		const screen = await renderVirtual({
			itemHeight: flat,
			virtualizer: smallVirtualizer({ estimateSize: (index) => flat(index) })
		});

		await scrollTo(screen, 2000, span(100, 105));
		control(screen, 'input-100').focus();
		await scrollTo(screen, 2040, [...span(99, 101), ...span(103, 107)]);

		expect(spacerOf(screen, 'between')).toBe(0);
	});

	test('reaches the last item, also when items are taller than estimated', async () => {
		const screen = await renderVirtual({ items: manyAccounts(400), itemHeight: 30 });
		const list = listOf(screen);

		await vi.waitFor(() => {
			list.scrollTop = list.scrollHeight;
			expect(itemOf(screen, 399)).not.toBeNull();
			expect(itemOf(screen, 399)!.getBoundingClientRect().bottom).toBeCloseTo(
				list.getBoundingClientRect().bottom,
				0
			);
		});
	});

	test('unmounts the items that leave it', async () => {
		const unmounted: number[] = [];
		const onitem = (id: number) => () => void unmounted.push(id);
		const screen = await renderVirtual({ onitem });

		await expectIds(screen, span(0, 4));
		unmounted.length = 0;
		await scrollTo(screen, 2000, span(100, 104));

		expect(unmounted.sort()).toEqual(span(0, 4));
	});

	test('reads a gap that changes with the style of the list', async () => {
		const screen = await renderVirtual();

		await expectIds(screen, span(0, 4));
		await sizesDelivered();
		await screen.rerender({ listStyle: 'height: 100px; row-gap: 5px' });

		await vi.waitFor(() => expect(listOf(screen).scrollHeight).toBe(300 * 25 - 5));
	});

	test.each([
		['a list without a height renders every item', '', 60],
		['a list with a maximum height renders what fits', 'max-height: 100px', 5]
	])('%s', async (_, listStyle, rendered) => {
		const { loader, answer } = gatedLoader();
		const collection = accountCollection(loader, { pageSize: 100 });
		const screen = await renderVirtual({ collection, listStyle });

		await answer(0, { items: manyAccounts(60), total: 60 });

		await expectIds(screen, span(0, rendered - 1));
	});
});

describe('when a view is virtual', () => {
	test.each([
		[200, undefined, false],
		[201, undefined, true],
		[4, 3, true],
		[3, 3, false],
		[0, 0, false],
		[1, 0, true]
	])('%i items with the threshold %s: %s', async (count, threshold, virtual) => {
		const virtualizer = createVirtualizer({ estimateSize: () => 20, overscan: 0, threshold });
		const screen = await renderVirtual({ items: manyAccounts(count), virtualizer });

		expect(listOf(screen).hasAttribute('data-virtual')).toBe(virtual);
		expect(idsOf(screen)).toHaveLength(virtual ? Math.min(count, 5) : count);
		expect(isFree(virtualizer)).toBe(!virtual);
	});

	test.each(['list', 'grid'] as const)(
		'a mounting %s is bound at the height a theme gives a virtual list',
		async (layout) => {
			const theme = document.createElement('style');
			const virtualizer = smallVirtualizer();
			const { bind } = virtualizer;
			const heights: number[] = [];

			theme.textContent = '[data-ui-data-view-list][data-virtual] { height: 100px }';
			document.head.append(theme);
			onTestFinished(() => theme.remove());
			vi.spyOn(virtualizer, 'bind').mockImplementation((...args) => {
				heights.push(document.querySelector('[data-ui-data-view-list]')!.clientHeight);

				return bind(...args);
			});

			const screen = await renderVirtual({ layout, virtualizer, listStyle: '' });

			await expectIds(screen, span(0, layout === 'grid' ? 14 : 4));
			expect(heights).toEqual([100]);
		}
	);

	test('the loaded items count, not the total of the collection', async () => {
		const query = accountQuery({ pageSize: 20 });
		const collection = externalCollection({ query, items: manyAccounts(20), total: 400 });
		const screen = await renderVirtual({ collection });

		expect(idsOf(screen)).toHaveLength(20);
		expect(listOf(screen)).not.toHaveAttribute('data-virtual');
		expect(itemOf(screen, 0)).toHaveAttribute('aria-setsize', '400');
	});

	test('a mounted view mounts only the range of the items that load', async () => {
		const { loader, answer } = gatedLoader();
		const collection = accountCollection(loader, { pageSize: 500 });
		const mounted: number[] = [];
		const onitem = (id: number) => {
			mounted.push(id);

			return () => {};
		};
		const screen = await renderVirtual({ collection, onitem });

		expect(listOf(screen)).toHaveAttribute('aria-busy', 'true');
		await answer(0, { items, total: 300 });

		await expectIds(screen, span(0, 4));
		expect(mounted).toEqual(span(0, 4));
		expect(listOf(screen)).not.toHaveAttribute('aria-busy');
	});

	test('the empty item and the placeholder template stay as they are', async () => {
		const virtualizer = smallVirtualizer({ threshold: 0 });
		const screen = await renderVirtual({ items: [], virtualizer, withPlaceholder: true });
		const template = () => listOf(screen).querySelector(':scope > template');

		await expect.element(screen.getByText('No results')).toBeVisible();
		expect(template()).not.toBeNull();

		await screen.rerender({ items });
		await expectIds(screen, span(0, 4));
		expect(screen.getByText('No results').elements()).toHaveLength(0);
		expect(template()).not.toBeNull();
		expectContract(view(screen), 'data-view', { ignore });
	});
});

describe('switching while mounted', () => {
	test('crossing the threshold keeps the focused item and frees the virtualizer below it', async () => {
		const virtualizer = smallVirtualizer();
		const screen = await renderVirtual({ items: items.slice(0, 50), virtualizer });
		const input = screen.getByTestId('input-49').element() as HTMLInputElement;

		input.focus();
		input.value = 'draft';
		await screen.rerender({ items });
		await expectIds(screen, [...span(0, 4), ...span(48, 50)]);
		expect(document.activeElement).toBe(input);
		expect(isFree(virtualizer)).toBe(false);

		await screen.rerender({ items: items.slice(0, 50) });

		expect(idsOf(screen)).toEqual(span(0, 49));
		expect(listOf(screen)).not.toHaveAttribute('data-virtual');
		expect(listOf(screen).querySelector('[data-ui-data-view-spacer]')).toBeNull();
		expect(document.activeElement).toBe(input);
		expect(input.value).toBe('draft');
		expect(isFree(virtualizer)).toBe(true);
	});

	test('a reorderable view renders every item, and moves them', async () => {
		const virtualizer = smallVirtualizer();
		const onreorder = vi.fn();
		const screen = await renderVirtual({ items: items.slice(0, 60), virtualizer, onreorder });

		await expectIds(screen, span(0, 4));
		(screen.getByTestId('input-3').element() as HTMLElement).focus();
		await screen.rerender({ reorderable: true });

		expect(idsOf(screen)).toEqual(span(0, 59));
		expect(document.activeElement).toBe(screen.getByTestId('input-3').element());
		expect(isFree(virtualizer)).toBe(true);

		handleElement(screen, '0').focus();
		await userEvent.keyboard(' {ArrowDown} ');
		expect(idsOf(screen).slice(0, 3)).toEqual([1, 0, 2]);
		expect(onreorder).toHaveBeenCalledOnce();

		const focused = document.activeElement;

		await screen.rerender({ reorderable: false });
		await expectIds(screen, [1, 0, 2, 3, 4]);
		expect(focused?.isConnected).toBe(false);
		expect(isFree(virtualizer)).toBe(false);
	});

	test('a replaced, removed and restored virtualizer is bound only while it is used', async () => {
		const first = smallVirtualizer();
		const second = smallVirtualizer();
		const screen = await renderVirtual({ virtualizer: first });

		await scrollTo(screen, 2000, span(100, 104));

		const input = screen.getByTestId('input-102').element() as HTMLElement;

		input.focus();
		await screen.rerender({ virtualizer: second });
		await expectIds(screen, span(100, 104));
		expect([isFree(first), isFree(second)]).toEqual([true, false]);

		await screen.rerender({ virtualizer: undefined });
		expect(idsOf(screen)).toHaveLength(300);
		expect([isFree(first), isFree(second)]).toEqual([true, true]);

		await screen.rerender({ virtualizer: first });
		await vi.waitFor(() => expect(idsOf(screen).length).toBeLessThan(10));
		expect([isFree(first), isFree(second)]).toEqual([false, true]);
		expect(document.activeElement).toBe(input);

		await screen.unmount();
		expect(isFree(first)).toBe(true);
	});

	test('an unrelated prop leaves the binding alone', async () => {
		const virtualizer = smallVirtualizer();
		const bind = vi.spyOn(virtualizer, 'bind');
		const screen = await renderVirtual({ virtualizer });

		await expectIds(screen, span(0, 4));
		await screen.rerender({ itemHeight: 25, items: items.slice(0, 200) });
		await expectIds(screen, span(0, 3));

		expect(bind).toHaveBeenCalledOnce();
	});
});

describe('selection', () => {
	test('select-all and a Shift range take items that are not rendered', async () => {
		const collection = accountCollection(
			{ kind: 'local', items: () => items },
			{ pageSize: 300, selection: {} }
		);
		const screen = await renderVirtual({ collection, selection: true });
		const box = (id: number) => screen.getByRole('checkbox', { name: `Select ${id}`, exact: true });
		const all = screen.getByRole('checkbox', { name: 'Select all items' });

		await all.click();
		expect(collection.selection!.keys.size).toBe(300);
		await all.click();
		expect(collection.selection!.keys.size).toBe(0);

		await box(1).click();
		await scrollTo(screen, 2000, [...span(0, 2), ...span(100, 104)]);
		await box(102).click({ modifiers: ['Shift'] });

		expect([...collection.selection!.keys]).toEqual(span(1, 102));
		expect(itemOf(screen, 101)).toHaveAttribute('data-selected');
		await sizesDelivered();
	});
});
