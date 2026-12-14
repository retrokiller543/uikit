import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { centre, firePointer, mountSortable } from '../../test/sortable-fixtures.js';

const name = (id: string) => `Item ${id}`;

/** Mounts a list and picks its first item up with the keyboard. */
async function pickUp(options: Parameters<typeof mountSortable>[0] = {}) {
	const list = mountSortable({ label: name, ...options });

	list.items.get('a')!.focus();
	await userEvent.keyboard(' ');

	return list;
}

test('announcements count within the list by default', async () => {
	const { region, unmount } = await pickUp();

	expect(region).toHaveTextContent('Item a picked up. Position 1 of 4.');
	await userEvent.keyboard('{ArrowDown}');
	expect(region).toHaveTextContent('Item a preview position 2 of 4.');
	await userEvent.keyboard('{Enter}');
	await vi.waitFor(() => expect(region).toHaveTextContent('Item a moved to position 2 of 4.'));
	unmount();
});

test('announcedPosition states the place in a longer list', async () => {
	const { region, order, unmount } = await pickUp({
		announcedPosition: (index) => ({ position: 11 + index, total: 40 })
	});

	expect(region).toHaveTextContent('Item a picked up. Position 11 of 40.');
	await userEvent.keyboard('{ArrowDown}');
	expect(region).toHaveTextContent('Item a preview position 12 of 40.');
	await userEvent.keyboard('{Enter}');
	await vi.waitFor(() => expect(region).toHaveTextContent('Item a moved to position 12 of 40.'));
	expect(order()).toBe('bacd');
	unmount();
});

test('cancel() announces the end of a keyboard pickup, as Escape does', async () => {
	const { region, sortable, order, unmount } = await pickUp();

	sortable.cancel();
	await Promise.resolve();
	expect(region).toHaveTextContent('Item a move cancelled.');

	await userEvent.keyboard(' ');
	expect(region).toHaveTextContent('Item a picked up. Position 1 of 4.');
	await userEvent.keyboard('{Escape}');
	expect(region).toHaveTextContent('Item a move cancelled.');
	expect(order()).toBe('abcd');
	unmount();
});

test('cancel() announces nothing when nothing is picked up by keyboard', async () => {
	const { region, items, sortable, unmount } = mountSortable({ label: name });
	const item = items.get('a')!;
	const start = centre(item);

	sortable.cancel();
	await Promise.resolve();
	expect(region).toBeEmptyDOMElement();

	firePointer(item, 'pointerdown', start);
	firePointer(item, 'pointermove', { x: start.x, y: start.y + 10 });
	expect(item).toHaveAttribute('data-ui-sortable-dragging');
	sortable.cancel();
	await Promise.resolve();
	expect(region).toBeEmptyDOMElement();
	unmount();
});

test('destroy() announces nothing', async () => {
	const { region, sortable, unmount } = await pickUp();

	sortable.destroy();
	await Promise.resolve();

	expect(region.textContent).not.toContain('cancelled');
	unmount();
});
