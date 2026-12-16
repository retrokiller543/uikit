import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { cleanup, mountSortable } from '../../test/sortable-fixtures.js';
import { createOrderController, createSortable } from './index.js';

test('sortable exposes semantic keyboard movement through handles', async () => {
	let ids = ['a', 'b', 'c'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order });
	const zone = document.createElement('ul');
	const item = document.createElement('li');
	const handle = document.createElement('button');
	item.append(handle);
	zone.append(item);
	const detachZone = sortable.zone(zone);
	const detachItem = sortable.item('a')(item);
	const detachHandle = sortable.handle('a')(handle);
	expect(item).toHaveAttribute('data-ui-sortable-has-handle');

	handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
	handle.dispatchEvent(
		new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
	);
	handle.dispatchEvent(
		new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
	);
	await Promise.resolve();

	expect(ids).toEqual(['b', 'a', 'c']);

	cleanup(detachHandle);
	cleanup(detachItem);
	cleanup(detachZone);
	sortable.destroy();
});

test('item-only mode exposes keyboard sorting without a handle', async () => {
	let ids = ['a', 'b'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order });
	const zone = document.createElement('div');
	const first = document.createElement('article');
	const second = document.createElement('article');
	zone.append(first, second);
	sortable.zone(zone);
	sortable.item('a')(first);
	sortable.item('b')(second);

	expect(first).toHaveAttribute('tabindex', '0');
	first.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
	first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
	first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
	await Promise.resolve();

	expect(ids).toEqual(['b', 'a']);

	sortable.destroy();
});

async function arrowMove(
	direction: 'ltr' | 'rtl',
	orientation: 'horizontal' | 'vertical',
	key: string
): Promise<string[]> {
	let ids = ['a', 'b', 'c'];
	const order = createOrderController({
		items: () => ids,
		move: ({ activeId, toIndex }) => {
			const next = ids.filter((id) => id !== activeId);
			next.splice(toIndex, 0, activeId);
			ids = next;
		}
	});
	const sortable = createSortable({ order, orientation });
	const zone = document.createElement('div');
	const nodes = ids.map(() => document.createElement('article'));
	zone.setAttribute('dir', direction);
	zone.style.direction = direction;
	zone.append(...nodes);
	document.body.append(zone);
	sortable.zone(zone);
	ids.forEach((id, index) => sortable.item(id)(nodes[index]));
	const press = (pressed: string) =>
		nodes[1].dispatchEvent(new KeyboardEvent('keydown', { key: pressed, bubbles: true }));

	press(' ');
	press(key);
	press('Enter');
	await Promise.resolve();
	sortable.destroy();
	zone.remove();

	return ids;
}

test('horizontal ltr sortable steps back on ArrowLeft and forward on ArrowRight', async () => {
	expect(await arrowMove('ltr', 'horizontal', 'ArrowLeft')).toEqual(['b', 'a', 'c']);
	expect(await arrowMove('ltr', 'horizontal', 'ArrowRight')).toEqual(['a', 'c', 'b']);
});

test('horizontal rtl sortable steps back on ArrowRight and forward on ArrowLeft', async () => {
	expect(await arrowMove('rtl', 'horizontal', 'ArrowRight')).toEqual(['b', 'a', 'c']);
	expect(await arrowMove('rtl', 'horizontal', 'ArrowLeft')).toEqual(['a', 'c', 'b']);
});

test('vertical sortable keeps ArrowUp and ArrowDown under rtl', async () => {
	expect(await arrowMove('rtl', 'vertical', 'ArrowUp')).toEqual(['b', 'a', 'c']);
	expect(await arrowMove('rtl', 'vertical', 'ArrowDown')).toEqual(['a', 'c', 'b']);
	expect(await arrowMove('rtl', 'vertical', 'ArrowLeft')).toEqual(['a', 'b', 'c']);
});

test.each([
	{ zone: 'ltr', item: 'rtl', order: 'bacd' },
	{ zone: 'rtl', item: 'ltr', order: 'abcd' }
] as const)(
	'ArrowRight in a horizontal $zone list ignores the $item direction of the item',
	async ({ zone, item, order }) => {
		const list = mountSortable({
			dir: zone,
			orientation: 'horizontal',
			zoneStyle: 'display: flex; width: 200px',
			itemStyle: 'width: 50px; height: 40px'
		});
		const first = list.items.get('a')!;

		first.dir = item;
		first.focus();
		await userEvent.keyboard(' {ArrowRight}{Enter}');

		expect(list.order()).toBe(order);
		list.unmount();
	}
);
