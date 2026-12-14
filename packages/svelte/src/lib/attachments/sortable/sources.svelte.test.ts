import type { PointerType } from '@tosic/uikit-core/attachments';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { cleanup, firePointer, mountSortable, startDrag } from '../../test/sortable-fixtures.js';

type MountedList = ReturnType<typeof mountSortable>;

/** Whether a press and a move with this pointer type picks an item up. */
function drags(
	{ zone, sortable }: MountedList,
	source: Element,
	pointerType: PointerType
): boolean {
	const { start } = startDrag(source, pointerType);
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
	let types: PointerType[] | undefined = ['touch'];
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

test('a keyboard-only handle leaves the item body without a drag source', async () => {
	const list = mountSortable({ handle: { pointer: false } });
	const body = list.items.get('a')!;

	expect(drags(list, body, 'mouse')).toBe(false);
	expect(drags(list, list.handles.get('a')!, 'mouse')).toBe(false);
	expect(body.style.touchAction).toBe('');
	list.handles.get('a')!.focus();
	await userEvent.keyboard(' ');
	expect(list.zone).toHaveAttribute('data-ui-sortable-active', 'a');
	list.unmount();
});

test('an item is a drag source again once its keyboard-only handle goes', () => {
	const list = mountSortable({ ids: ['a', 'b'] });
	const body = list.items.get('a')!;
	const grip = document.createElement('span');
	const detach = list.sortable.handle('a', { pointer: false })(grip);

	expect(drags(list, body, 'mouse')).toBe(false);
	cleanup(detach);

	expect(drags(list, body, 'mouse')).toBe(true);
	list.unmount();
});

test('a keyboard-only handle keeps its cursor and touch panning', () => {
	const { handles, unmount } = mountSortable({ handle: { pointer: false } });
	const { style } = handles.get('a')!;

	expect(style.touchAction).toBe('');
	expect(style.cursor).toBe('');
	unmount();
});

test('an element that is both item and handle can be panned by touch once detached', () => {
	const { sortable, items, detachItem, unmount } = mountSortable({
		item: { pointer: false, keyboard: false }
	});
	const item = items.get('a')!;

	sortable.handle('a', { keyboard: false })(item);
	expect(item.style.touchAction).toContain('none');
	detachItem('a');

	expect(item.style.touchAction).toBe('');
	unmount();
});

test('detaching an item picked up from its handle leaves nothing of the drag on it', async () => {
	const { items, handles, detachItem, unmount } = mountSortable({ handle: {} });
	const item = items.get('a')!;

	handles.get('a')!.focus();
	await userEvent.keyboard(' ');
	expect(item).toHaveAttribute('data-ui-sortable-dragging');
	detachItem('a');

	expect(item).not.toHaveAttribute('data-ui-sortable-dragging');
	expect(item.style.getPropertyValue('--ui-sortable-x')).toBe('');
	expect(item.style.getPropertyValue('--ui-sortable-y')).toBe('');
	unmount();
});

test.each([
	{ source: 'itself', handle: undefined },
	{ source: 'its handle', handle: {} }
])('detaching an item dragged by $source ends the drag as item-detached', ({ handle }) => {
	const onVisualChange = vi.fn();
	const { items, handles, detachItem, unmount } = mountSortable({ handle, onVisualChange });

	startDrag(handles.get('a') ?? items.get('a')!);
	detachItem('a');

	expect(onVisualChange).toHaveBeenLastCalledWith(
		expect.objectContaining({ phase: 'idle', reason: 'item-detached' })
	);
	unmount();
});

test('an item is released even when the callback for the ended drag throws', () => {
	const { items, attachItem, detachItem, unmount } = mountSortable({
		onVisualChange: ({ phase }) => {
			if (phase === 'idle') throw new Error('visual failed');
		}
	});
	const item = items.get('a')!;

	startDrag(item);
	expect(() => detachItem('a')).toThrow('visual failed');

	expect(item).not.toHaveAttribute('data-ui-sortable-item');
	expect(item.style.touchAction).toBe('');
	expect(() => attachItem('a')).not.toThrow();
	unmount();
});
