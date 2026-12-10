import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import FileUploaderFieldHost from './FileUploaderFieldHost.svelte';
import FileUploaderHost from './FileUploaderHost.svelte';
import FileUploaderTemplatesHost from './FileUploaderTemplatesHost.svelte';

const input = () => document.querySelector<HTMLInputElement>('[data-ui-file-uploader-input]')!;
const viewport = () => document.querySelector<HTMLElement>('[data-ui-file-uploader-viewport]')!;
const list = () => document.querySelector<HTMLElement>('[data-ui-file-uploader-list]')!;
const file = (name: string, type = 'text/csv', content = 'a') =>
	new File([content], name, { type });

function pick(files: File[]): void {
	const data = new DataTransfer();
	for (const entry of files) data.items.add(entry);
	input().files = data.files;
	input().dispatchEvent(new Event('change', { bubbles: true }));
}

afterEach(() => vi.restoreAllMocks());

test('wires a Field to the trigger so its label opens the chooser', async () => {
	const screen = await render(FileUploaderFieldHost);
	const trigger = screen.getByRole('button', { name: 'Statement' });
	const click = vi.spyOn(HTMLInputElement.prototype, 'click');

	await expect.element(trigger).toHaveAttribute('id');
	await expect.element(trigger).toHaveAttribute('aria-invalid', 'true');
	await expect.element(trigger).toHaveAttribute('aria-describedby');
	await expect.element(trigger).toHaveAttribute('aria-errormessage');
	expect(trigger.element().getAttribute('aria-describedby')).toContain(
		trigger.element().getAttribute('aria-errormessage')
	);
	expect(input().required).toBe(true);
	expect(trigger.element().hasAttribute('required')).toBe(false);
	expect(document.querySelector('label')!.htmlFor).toBe(trigger.element().id);

	await screen.getByText('Statement').click();
	expect(click).toHaveBeenCalled();
	expect(click.mock.contexts[0]).toBe(input());
});

test('lists the files with sizes, a summary and named remove buttons', async () => {
	const screen = await render(FileUploaderHost);

	pick([file('first.csv', 'text/csv', 'a'.repeat(1500)), file('second.csv')]);

	await expect.element(screen.getByRole('list', { name: 'Selected files' })).toBeVisible();
	await expect.element(screen.getByText('first.csv')).toBeVisible();
	await expect.element(screen.getByText('1.5KB', { exact: true })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Remove first.csv' })).toBeVisible();
	await expect.element(screen.getByText('2 files, 1.5KB')).toBeVisible();
	expect(document.querySelector('output[data-ui-file-uploader-summary]')).not.toBeNull();
	expectContract(document.querySelector('[data-ui-file-uploader]')!, 'file-uploader', {
		ignore: ['data-testid'],
		with: ['button']
	});
});

test('moves focus to the neighbouring remove button, then the list, after removing', async () => {
	const screen = await render(FileUploaderHost);
	pick([file('a.csv'), file('b.csv'), file('c.csv')]);

	await screen.getByRole('button', { name: 'Remove b.csv' }).click();
	await expect.element(screen.getByRole('button', { name: 'Remove c.csv' })).toHaveFocus();
	expect(input().files).toHaveLength(2);

	await screen.getByRole('button', { name: 'Remove c.csv' }).click();
	await expect.element(screen.getByRole('button', { name: 'Remove a.csv' })).toHaveFocus();

	await screen.getByRole('button', { name: 'Remove a.csv' }).click();
	await expect.element(list()).toHaveFocus();
	await expect.element(screen.getByTestId('count')).toHaveTextContent('0:4');
	expect(input().files).toHaveLength(0);
});

test('lists the latest rejections with reasons and announces the counts in a mounted live region', async () => {
	const screen = await render(FileUploaderHost, {
		maxFileSize: 1,
		fileTypes: { allow: ['text/csv'], deny: ['.exe'] }
	});
	const status = document.querySelector<HTMLElement>('[data-ui-file-uploader-status]')!;

	expect(status.getAttribute('role')).toBe('status');
	expect(status.getAttribute('aria-live')).toBe('polite');
	expect(status.textContent).toBe('');

	pick([
		file('ok.csv'),
		file('big.csv', 'text/csv', 'ab'),
		file('x.exe', 'text/csv'),
		file('n.txt', 'text/plain')
	]);

	await expect.element(status).toHaveTextContent('1 file accepted, 3 rejected.');
	const rejected = document.querySelector('[data-ui-file-uploader-rejected]')!;
	expect(rejected.textContent).toContain('big.csv');
	expect(rejected.textContent).toContain('larger than 1B');
	expect(rejected.textContent).toContain('This file type is denied.');
	expect(rejected.textContent).toContain('This file type is not allowed.');

	pick([file('ok.csv')]);
	await expect.element(status).toHaveTextContent('1 file accepted.');
	expect(document.querySelector('[data-ui-file-uploader-rejected]')).toBeNull();
});

test('turns custom and count rejections into text through labels.reason', async () => {
	await render(FileUploaderHost, {
		multiple: false,
		validateFile: (candidate: File) =>
			candidate.name === 'bad.csv' ? { valid: false, reason: 'Bad file.' } : undefined,
		labels: { reason: ({ code, reason, limit }) => `${code}:${reason ?? limit}` }
	});

	pick([file('bad.csv')]);
	await vi.waitFor(() =>
		expect(document.querySelector('[data-ui-file-uploader-reason]')?.textContent).toBe(
			'custom:Bad file.'
		)
	);

	pick([file('a.csv'), file('b.csv')]);
	await vi.waitFor(() =>
		expect(document.querySelector('[data-ui-file-uploader-reason]')?.textContent).toBe(
			'too-many-files:1'
		)
	);
});

test('makes the list a focusable labelled region only while it overflows', async () => {
	const style = document.createElement('style');
	style.textContent = '[data-ui-file-uploader-viewport] { max-height: 60px; }';
	document.head.append(style);
	try {
		const screen = await render(FileUploaderHost);

		expect(viewport().hasAttribute('tabindex')).toBe(false);
		pick(Array.from({ length: 8 }, (_, index) => file(`file-${index}.csv`)));

		await expect
			.element(screen.getByRole('region', { name: 'Selected files' }))
			.toHaveAttribute('tabindex', '0');
		expect(getComputedStyle(viewport()).overflowY).toBe('auto');
		expect(getComputedStyle(viewport()).overscrollBehaviorY).toBe('contain');

		pick([file('only.csv')]);
		await vi.waitFor(() => expect(viewport().hasAttribute('tabindex')).toBe(false));
		expect(viewport().hasAttribute('role')).toBe(false);
		expect(viewport().hasAttribute('aria-label')).toBe(false);
	} finally {
		style.remove();
	}
});

test('renders custom trigger, hint and item snippets, and keeps focus handling for them', async () => {
	const screen = await render(FileUploaderTemplatesHost, { multiple: true });
	const click = vi.spyOn(HTMLInputElement.prototype, 'click');

	await screen.getByRole('button', { name: 'Attach' }).click();
	expect(click).toHaveBeenCalledOnce();
	await expect.element(screen.getByText('Drop receipts here')).toBeVisible();

	pick([file('a.csv'), file('b.csv')]);
	await expect.element(screen.getByText('1. a.csv')).toBeVisible();
	await screen.getByRole('button', { name: 'Remove a.csv' }).click();
	await expect.element(screen.getByRole('button', { name: 'Remove b.csv' })).toHaveFocus();
});

test('takes every user-facing string from labels', async () => {
	const screen = await render(FileUploaderHost, {
		labels: {
			choose: 'Välj filer',
			hint: 'Släpp filer här',
			list: 'Valda filer',
			remove: (name: string) => `Ta bort ${name}`,
			summary: (count: number) => `${count} valda`,
			status: (accepted: number) => `${accepted} godkända`
		}
	});

	await expect.element(screen.getByRole('button', { name: 'Välj filer' })).toBeVisible();
	await expect.element(screen.getByText('Släpp filer här')).toBeVisible();
	pick([file('a.csv')]);
	await expect.element(screen.getByRole('button', { name: 'Ta bort a.csv' })).toBeVisible();
	await expect.element(screen.getByText('1 valda')).toBeVisible();
	await expect.element(screen.getByText('1 godkända')).toBeVisible();
	await expect.element(screen.getByRole('list', { name: 'Valda filer' })).toBeVisible();
});
