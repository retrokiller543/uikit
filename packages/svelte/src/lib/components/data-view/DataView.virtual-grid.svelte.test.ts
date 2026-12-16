import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { manyAccounts } from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import { view } from '../../test/data-view-fixtures.js';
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
import DataViewVirtualHost from './DataViewVirtualHost.svelte';

const twoColumns = 'width: 230px; --ui-data-view-min-item-width: 100px';

expectNoReportedErrors();

function renderGrid(props: Parameters<typeof renderVirtual>[0] = {}) {
	return renderVirtual({ layout: 'grid', ...props });
}

describe('a virtual grid', () => {
	test('renders whole rows of the columns the browser made', async () => {
		const screen = await renderGrid();

		await expectIds(screen, span(0, 14));
		expect(new Set(span(0, 2).map((id) => topOf(screen, id))).size).toBe(1);
		expect(listOf(screen).scrollHeight).toBe(2000);

		await scrollTo(screen, 1000, span(150, 164));
		expect(topOf(screen, 150)).toBe(0);
		expect(itemOf(screen, 151)).toHaveAttribute('aria-posinset', '152');
		expectContract(view(screen), 'data-view', { ignore: ['data-testid'] });
	});

	test('ends with a row that is not full', async () => {
		const screen = await renderGrid({ items: manyAccounts(100) });

		await scrollTo(screen, 5000, span(87, 99));

		expect(listOf(screen).scrollHeight).toBe(34 * 20);
	});

	test('measures the first item of each row, and the taller rows make the list longer', async () => {
		const screen = await renderGrid({ itemHeight: 40 });

		await expectIds(screen, span(0, 8));

		expect(listOf(screen).scrollHeight).toBe(3 * 40 + 97 * 20);
	});

	test('keeps the focused row and the rows next to it whole, with full-width spacers around them', async () => {
		const screen = await renderGrid();
		const input = control(screen, 'input-7');

		input.focus();
		await scrollTo(screen, 1000, [...span(3, 11), ...span(150, 164)]);

		expect(document.activeElement).toBe(input);
		expect(topOf(screen, 150)).toBe(0);
		expect(spacerOf(screen, 'before')).toBe(20);
		expect(spacerOf(screen, 'between')).toBe(46 * 20);
		expect(listOf(screen).scrollHeight).toBe(2000);
		expectContract(view(screen), 'data-view', { ignore: ['data-testid'] });
	});
});

describe('regrouping', () => {
	test('on a resize keeps the items mounted, with their focus, text and selection', async () => {
		const screen = await renderGrid();
		const first = () => span(0, 9).map((id) => itemOf(screen, id));
		const kept = () => first().every((item, index) => item === before[index]);
		const input = control(screen, 'input-2') as HTMLInputElement;

		await expectIds(screen, span(0, 14));

		const before = first();

		input.focus();
		input.value = 'Partly typed';
		input.setSelectionRange(2, 6, 'forward');
		await screen.rerender({ style: twoColumns });

		await expectIds(screen, span(0, 9));
		expect(listOf(screen).scrollHeight).toBe(3000);
		expect(kept()).toBe(true);
		expect(document.activeElement).toBe(input);
		expect(input.value).toBe('Partly typed');
		expect([input.selectionStart, input.selectionEnd]).toEqual([2, 6]);

		view(screen).setAttribute('style', 'width: 430px; --ui-data-view-min-item-width: 100px');
		await expectIds(screen, span(0, 19));
		expect(kept()).toBe(true);
		await sizesDelivered();
	});

	test('follows columns that change without a resize', async () => {
		const screen = await renderGrid();

		await expectIds(screen, span(0, 14));
		await sizesDelivered();
		await screen.rerender({ style: 'width: 330px; --ui-data-view-min-item-width: 150px' });

		await expectIds(screen, span(0, 9));
		expect(listOf(screen).scrollHeight).toBe(3000);
	});

	test('measures an item for the row it moved to', async () => {
		const screen = await renderGrid();

		await expectIds(screen, span(0, 14));
		await screen.rerender({ style: twoColumns });
		await expectIds(screen, span(0, 9));
		await sizesDelivered();

		itemOf(screen, 9)!.style.height = '60px';
		await vi.waitFor(() => expect(spacerOf(screen, 'after')).toBe(150 * 20 + 40 - (4 * 20 + 60)));
		expect(idsOf(screen)).toEqual(span(0, 9));
	});

	test('measures a row again when its tallest item leaves it and the others keep their size', async () => {
		const screen = await renderGrid({
			style: 'width: 430px',
			listStyle:
				'height: 100px; grid-template-columns: repeat(auto-fill, 100px); align-items: start',
			itemHeight: (id) => (id === 3 ? 60 : 20)
		});

		await expectIds(screen, span(0, 11));
		await sizesDelivered();
		await screen.rerender({ style: 'width: 330px' });

		await expectIds(screen, span(0, 8));
		expect(listOf(screen).scrollHeight).toBe(60 + 99 * 20);
	});

	test('sizes a row by its tallest item', async () => {
		const screen = await renderGrid({
			style: twoColumns,
			itemHeight: (id) => (id === 1 ? 80 : 20)
		});

		await expectIds(screen, span(0, 3));
		await vi.waitFor(() => expect(listOf(screen).scrollHeight).toBe(80 + 149 * 20));
	});

	test('follows items that are removed, added and loaded into an empty grid', async () => {
		const screen = await renderGrid({ items: [] });

		expect(idsOf(screen)).toEqual([]);
		await screen.rerender({ items });
		await expectIds(screen, span(0, 14));

		await scrollTo(screen, 1000, span(150, 164));
		await screen.rerender({ items: items.filter((item) => item.id % 2 === 0) });
		await expectIds(
			screen,
			span(135, 149).map((index) => index * 2)
		);

		await screen.rerender({ items: [...items].reverse() });
		await vi.waitFor(() => expect(idsOf(screen)).toHaveLength(15));
		expect(listOf(screen).scrollHeight).toBe(2000);
	});
});

test('passing the threshold keeps the items in view mounted', async () => {
	const screen = await renderGrid({ items: items.slice(0, 50) });
	const shown = span(0, 14).map((id) => itemOf(screen, id));

	await screen.rerender({ items });

	await expectIds(screen, span(0, 14));
	expect(shown.every((item, id) => item === itemOf(screen, id))).toBe(true);
});

test('one virtualizer serves a layout switch, keeping the focused item', async () => {
	const virtualizer = smallVirtualizer();
	const screen = await renderGrid({ virtualizer, layout: 'list', toggle: true });
	const input = control(screen, 'input-2');

	await expectIds(screen, span(0, 4));
	input.focus();
	await screen.rerender({ layout: 'grid' });
	await expectIds(screen, span(0, 14));
	expect(document.activeElement).toBe(input);

	await screen.getByRole('button', { name: 'List' }).click();
	await expectIds(screen, span(0, 4));
	expect(control(screen, 'input-2')).toBe(input);
	expect(isFree(virtualizer)).toBe(false);

	await screen.unmount();
	expect(isFree(virtualizer)).toBe(true);
});
