import { expect, test, vi } from 'vitest';
import { fileDrop } from './fileDrop.js';

function transfer(...files: File[]): DataTransfer {
	const data = new DataTransfer();
	for (const file of files) data.items.add(file);

	return data;
}

function drag(type: string, dataTransfer: DataTransfer): DragEvent {
	return new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });
}

function mount(options: Parameters<typeof fileDrop>[0]) {
	const element = document.createElement('div');
	const child = element.appendChild(document.createElement('span'));
	const cleanup = fileDrop(options)(element);
	document.body.append(element);

	return { element, child, cleanup: cleanup as () => void };
}

test('reports dragging across child elements and the dropped files, and prevents only file drags', () => {
	const onDrop = vi.fn();
	const onDragging = vi.fn();
	const { element, child } = mount({ onDrop, onDragging });
	const file = new File(['a'], 'statement.csv', { type: 'text/csv' });
	const data = transfer(file);

	expect(element.dispatchEvent(drag('dragenter', data))).toBe(false);
	child.dispatchEvent(drag('dragenter', data));
	child.dispatchEvent(drag('dragleave', data));
	expect(onDragging.mock.calls).toEqual([[true]]);

	element.dispatchEvent(drag('dragleave', data));
	expect(onDragging.mock.calls).toEqual([[true], [false]]);

	element.dispatchEvent(drag('dragenter', data));
	const over = drag('dragover', data);
	element.dispatchEvent(over);
	const drop = drag('drop', data);
	element.dispatchEvent(drop);

	expect(over.defaultPrevented).toBe(true);
	expect(drop.defaultPrevented).toBe(true);
	expect(onDragging.mock.calls.at(-1)).toEqual([false]);
	expect(onDrop).toHaveBeenCalledOnce();
	expect(onDrop.mock.calls[0][0]).toEqual([file]);
	element.remove();
});

test('ignores drags that carry no files', () => {
	const onDrop = vi.fn();
	const onDragging = vi.fn();
	const { element } = mount({ onDrop, onDragging });
	const text = new DataTransfer();
	text.setData('text/plain', 'hello');

	for (const type of ['dragenter', 'dragover', 'drop']) {
		expect(element.dispatchEvent(drag(type, text))).toBe(true);
	}
	expect(onDrop).not.toHaveBeenCalled();
	expect(onDragging).not.toHaveBeenCalled();
	element.remove();
});

test('does nothing while disabled, and removes its listeners on cleanup', () => {
	const onDrop = vi.fn();
	const data = transfer(new File(['a'], 'a.txt'));
	const disabled = mount({ onDrop, disabled: true });

	expect(disabled.element.dispatchEvent(drag('drop', data))).toBe(true);

	const active = mount({ onDrop });
	active.cleanup();
	expect(active.element.dispatchEvent(drag('drop', data))).toBe(true);
	expect(onDrop).not.toHaveBeenCalled();
	disabled.element.remove();
	active.element.remove();
});
