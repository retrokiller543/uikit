import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { centre, cleanup, firePointer, mountSortable } from '../../test/sortable-fixtures.js';

type MountedList = ReturnType<typeof mountSortable>;

/** Whether a press and a move with this pointer type picks an item up. */
function drags({ zone, sortable }: MountedList, source: Element, pointerType: string): boolean {
	const start = centre(source);

	firePointer(source, 'pointerdown', start, pointerType);
	firePointer(source, 'pointermove', { x: start.x, y: start.y + 10 }, pointerType);
	const active = zone.hasAttribute('data-ui-sortable-active');
	firePointer(source, 'pointerup', start, pointerType);
	sortable.cancel();

	return active;
}

test('a keyboard move is one step after the item attachment ran again on its own', async () => {
	const { handles, zone, attachItem, detachItem, order, unmount } = mountSortable({ handle: {} });

	detachItem('a');
	attachItem('a');
	handles.get('a')!.focus();
	await userEvent.keyboard(' ');
	expect(zone).toHaveAttribute('data-ui-sortable-active', 'a');
	await userEvent.keyboard('{ArrowDown}');
	await userEvent.keyboard(' ');

	expect(order()).toBe('bacd');
	unmount();
});

test('a handle starts nothing while its item is detached', async () => {
	const { handles, zone, detachItem, unmount } = mountSortable({ handle: {} });

	detachItem('a');
	handles.get('a')!.focus();
	await userEvent.keyboard(' ');

	expect(zone).not.toHaveAttribute('data-ui-sortable-active');
	unmount();
});

test('cleanup keeps a label, role and tab index the app changed meanwhile', () => {
	const { sortable, unmount } = mountSortable({ ids: ['a'] });
	const handle = document.createElement('span');
	handle.setAttribute('aria-label', 'Reorder Draft');
	const detach = sortable.handle('a')(handle);

	handle.setAttribute('aria-label', 'Reorder Final');
	handle.setAttribute('role', 'switch');
	handle.setAttribute('tabindex', '-1');
	cleanup(detach);

	expect(handle).toHaveAttribute('aria-label', 'Reorder Final');
	expect(handle).toHaveAttribute('role', 'switch');
	expect(handle).toHaveAttribute('tabindex', '-1');
	unmount();
});

test('cleanup takes back the label, role and tab index the sortable set', () => {
	const { sortable, unmount } = mountSortable({ ids: ['a'], label: () => 'First' });
	const handle = document.createElement('span');
	handle.setAttribute('role', 'img');
	const detach = sortable.handle('a')(handle);

	expect(handle).toHaveAttribute('aria-label', 'Move First');
	expect(handle).toHaveAttribute('role', 'button');
	expect(handle).toHaveAttribute('tabindex', '0');
	cleanup(detach);

	expect(handle).not.toHaveAttribute('aria-label');
	expect(handle).toHaveAttribute('role', 'img');
	expect(handle).not.toHaveAttribute('tabindex');
	unmount();
});

test('pointerTypes of a handle limit that handle only', () => {
	const list = mountSortable({ handle: {}, item: { pointer: false, keyboard: false } });
	const body = list.items.get('a')!;
	const button = list.handles.get('a')!;
	list.sortable.handle('a', { pointerTypes: ['mouse', 'pen'], keyboard: false })(body);

	expect(drags(list, body, 'touch')).toBe(false);
	expect(drags(list, body, 'mouse')).toBe(true);
	expect(drags(list, button, 'touch')).toBe(true);
	expect(body.style.touchAction).toBe('');
	expect(button.style.touchAction).toContain('none');
	list.unmount();
});

test('pointerTypes of a handle override those of the sortable, and undefined falls back', () => {
	let types: string[] | undefined = ['touch'];
	const list = mountSortable({ pointerTypes: ['mouse'], handle: { pointerTypes: () => types } });
	const button = list.handles.get('a')!;

	expect(button.style.touchAction).toContain('none');
	expect(drags(list, button, 'touch')).toBe(true);
	expect(drags(list, button, 'mouse')).toBe(false);

	types = undefined;
	expect(drags(list, button, 'touch')).toBe(false);
	expect(drags(list, button, 'mouse')).toBe(true);
	list.unmount();
});

test('only a source that touch can drag turns off touch panning', () => {
	const mouseOnly = mountSortable({ pointerTypes: () => ['mouse', 'pen'] });
	const any = mountSortable();

	expect(mouseOnly.items.get('a')!.style.touchAction).toBe('');
	expect(any.items.get('a')!.style.touchAction).toContain('none');
	mouseOnly.unmount();
	any.unmount();
});

test('a detached source can be panned by touch again', () => {
	const { items, handles, detachItem, unmount } = mountSortable({ handle: {} });
	const plain = mountSortable();

	detachItem('a');
	plain.detachItem('a');

	expect(handles.get('a')!.style.touchAction).toBe('');
	expect(items.get('a')!.style.touchAction).toBe('');
	expect(plain.items.get('a')!.style.touchAction).toBe('');
	unmount();
	plain.unmount();
});
