import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import FileUploaderHost from './FileUploaderHost.svelte';

const ignore = ['data-testid'];
const input = () => document.querySelector<HTMLInputElement>('[data-ui-file-uploader-input]')!;
const root = () => document.querySelector<HTMLElement>('[data-ui-file-uploader]')!;
const csv = (name = 'statement.csv') => new File(['a'], name, { type: 'text/csv' });
const text = (name = 'notes.txt') => new File(['a'], name, { type: 'text/plain' });

function transfer(files: File[]): DataTransfer {
	const data = new DataTransfer();
	for (const file of files) data.items.add(file);

	return data;
}

function pick(files: File[]): void {
	input().files = transfer(files).files;
	input().dispatchEvent(new Event('change', { bubbles: true }));
}

function drop(files: File[]): void {
	const dataTransfer = transfer(files);
	root().dispatchEvent(
		new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer })
	);
	root().dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
}

function captureError(action: () => void): unknown {
	let error: unknown;
	const handler = (event: ErrorEvent) => {
		error = event.error;
		event.preventDefault();
	};

	window.addEventListener('error', handler);
	action();
	window.removeEventListener('error', handler);

	return error;
}

afterEach(() => vi.unstubAllGlobals());

test('renders the contract and keeps the hidden input out of the tab order', async () => {
	const screen = await render(FileUploaderHost, { class: 'custom', 'data-testid': 'uploader' });
	const trigger = screen.getByRole('button', { name: 'Choose files' });

	expectContract(root(), 'file-uploader', { ignore, with: ['button'] });
	expect(root().classList.contains('custom')).toBe(true);
	expect(input().tabIndex).toBe(-1);
	expect(input().name).toBe('files');
	expect(input().form).toBe(document.querySelector('#uploads'));
	await expect.element(trigger).toHaveAttribute('data-ui-file-uploader-trigger');
	await expect.element(root()).toHaveAttribute('data-empty');
});

test('takes picked and dropped files through one policy and submits only the accepted ones', async () => {
	const onfileschange = vi.fn();
	const screen = await render(FileUploaderHost, {
		fileTypes: { allow: ['text/*'], deny: ['text/csv'] },
		onfileschange
	});
	const plain = text();

	pick([csv(), plain]);
	await expect.element(screen.getByTestId('count')).toHaveTextContent('1:1');
	expect(input().files).toHaveLength(1);
	expect(new FormData(document.querySelector('form')!).getAll('files')).toEqual([plain]);
	expect(onfileschange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			source: 'pick',
			files: [plain],
			accepted: [plain],
			rejected: [expect.objectContaining({ code: 'type-denied' })]
		})
	);

	drop([csv('other.csv')]);
	await expect.element(screen.getByTestId('count')).toHaveTextContent('0:2');
	expect(input().files).toHaveLength(0);
	expect(onfileschange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			source: 'drop',
			rejected: [expect.objectContaining({ code: 'type-denied' })]
		})
	);
	expect(onfileschange.mock.calls[1][0].event).toBeInstanceOf(DragEvent);
});

test('marks the root while files are dragged over it and ignores drops when drop is off', async () => {
	const onfileschange = vi.fn();
	const screen = await render(FileUploaderHost, { onfileschange });
	const data = transfer([csv()]);

	root().dispatchEvent(
		new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: data })
	);
	await expect.element(root()).toHaveAttribute('data-dragging');
	root().dispatchEvent(
		new DragEvent('dragleave', { bubbles: true, cancelable: true, dataTransfer: data })
	);
	await expect.element(root()).not.toHaveAttribute('data-dragging');

	screen.unmount();
	await render(FileUploaderHost, { drop: false, onfileschange });
	drop([csv()]);
	expect(onfileschange).not.toHaveBeenCalled();
	expect(document.querySelector('[data-ui-file-uploader-hint]')).toBeNull();
});

test('falls back to clearing the input when it cannot rewrite its files', async () => {
	const onfileschange = vi.fn((change) => {
		const submitted = new FormData(document.querySelector('form')!).get('files') as File;

		expect(submitted.name).toBe('');
		expect(change.accepted).toHaveLength(1);
	});
	await render(FileUploaderHost, { maxFileSize: 1, onfileschange });
	input().files = transfer([
		csv('ok.csv'),
		new File(['ab'], 'big.csv', { type: 'text/csv' })
	]).files;

	vi.stubGlobal('DataTransfer', undefined);
	input().dispatchEvent(new Event('change', { bubbles: true }));
	vi.unstubAllGlobals();

	expect(input().value).toBe('');
	expect(onfileschange).toHaveBeenCalledOnce();
});

test('keeps the previous selection and rethrows when validation fails, then accepts a retry', async () => {
	const failure = new Error('Custom validation failed.');
	const validateFile = vi.fn<(file: File) => undefined>().mockImplementationOnce(() => {
		throw failure;
	});
	const screen = await render(FileUploaderHost, { validateFile });
	const candidate = csv();

	expect(captureError(() => pick([candidate]))).toBe(failure);
	expect(input().value).toBe('');
	await expect.element(screen.getByTestId('count')).toHaveTextContent('0:0');

	pick([candidate]);
	await expect.element(screen.getByTestId('count')).toHaveTextContent('1:1');
	expect(captureError(() => pick([csv('b.csv')]))).toBeUndefined();
});

test('rejects malformed type policies with a TypeError and an empty input', async () => {
	await render(FileUploaderHost, { fileTypes: { allow: ['image/'] } });

	expect(captureError(() => pick([csv()]))).toBeInstanceOf(TypeError);
	expect(input().value).toBe('');
});

test('clear() empties the input and the binding, focuses the trigger and allows the same file again', async () => {
	const onfileschange = vi.fn();
	const screen = await render(FileUploaderHost, { onfileschange });
	const file = csv();

	pick([file]);
	await expect.element(screen.getByTestId('count')).toHaveTextContent('1:1');
	await screen.getByRole('button', { name: 'Clear files' }).click();

	expect(input().value).toBe('');
	await expect.element(screen.getByRole('button', { name: 'Choose files' })).toHaveFocus();
	await expect.element(screen.getByTestId('count')).toHaveTextContent('0:2');
	expect(onfileschange).toHaveBeenLastCalledWith(
		expect.objectContaining({ source: 'clear', files: [] })
	);

	pick([file]);
	await expect.element(screen.getByTestId('count')).toHaveTextContent('1:3');
});

test('clear({ focus: false }) leaves focus where it is', async () => {
	const screen = await render(FileUploaderHost);
	pick([csv()]);
	const other = screen.getByRole('button', { name: 'Clear quietly' });

	other.element().focus();
	(other.element() as HTMLButtonElement).click();

	await expect.element(screen.getByRole('button', { name: 'Choose files' })).not.toHaveFocus();
});

test('writes externally assigned files to the input without reporting a change', async () => {
	const onfileschange = vi.fn();
	const screen = await render(FileUploaderHost, { onfileschange });

	await screen.getByRole('button', { name: 'Set externally' }).click();
	expect(input().files).toHaveLength(1);
	expect(input().files![0].name).toBe('external.csv');
	await screen.getByRole('button', { name: 'Clear externally' }).click();
	expect(input().value).toBe('');
	expect(onfileschange).not.toHaveBeenCalled();
});

test('restores the files on a form reset, and keeps them when the reset is prevented', async () => {
	const onfileschange = vi.fn();
	const screen = await render(FileUploaderHost, { onfileschange });

	pick([csv()]);
	await screen.getByRole('button', { name: 'Reset form' }).click();
	await expect.element(screen.getByTestId('count')).toHaveTextContent('0:2');
	expect(onfileschange).toHaveBeenLastCalledWith(
		expect.objectContaining({ source: 'reset', files: [] })
	);

	screen.unmount();
	const prevented = await render(FileUploaderHost, { preventReset: true, onfileschange });
	pick([csv()]);
	await prevented.getByRole('button', { name: 'Reset form' }).click();
	await new Promise((resolve) => setTimeout(resolve, 50));
	await expect.element(prevented.getByTestId('count')).toHaveTextContent('1:1');
	expect(input().files).toHaveLength(1);
});

test('disables the trigger, the input and the drop target', async () => {
	const onfileschange = vi.fn();
	const screen = await render(FileUploaderHost, { disabled: true, onfileschange });

	await expect.element(screen.getByRole('button', { name: 'Choose files' })).toBeDisabled();
	expect(input().disabled).toBe(true);
	await expect.element(root()).toHaveAttribute('data-disabled');
	drop([csv()]);
	expect(onfileschange).not.toHaveBeenCalled();
	await expect.element(root()).not.toHaveAttribute('data-dragging');
});
