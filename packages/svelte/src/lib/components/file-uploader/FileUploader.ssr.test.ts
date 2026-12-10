import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import FileUploaderSsrHost from './FileUploaderSsrHost.svelte';

test('renders the hidden input, the trigger and an empty live status on the server', () => {
	const { body } = render(FileUploaderSsrHost);

	expect(body).toContain('data-ui-file-uploader');
	expect(body).toMatch(/<input[^>]*type="file"[^>]*name="statements"/);
	expect(body).toMatch(/<button[^>]*data-ui-file-uploader-trigger[^>]*>/);
	expect(body).toContain('Choose file');
	expect(body).toMatch(/<span[^>]*data-ui-file-uploader-status[^>]*role="status"/);
});
