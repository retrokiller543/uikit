import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import PageHeaderSsrTestHost from './PageHeaderSsrTestHost.svelte';

test('renders the header with the title before the actions on the server', () => {
	const { body } = render(PageHeaderSsrTestHost);

	expect(body).toContain('<header data-ui-page-header');
	expect(body.indexOf('<h1>Accounts</h1>')).toBeGreaterThan(-1);
	expect(body.indexOf('<h1>')).toBeLessThan(body.indexOf('Export'));
	expect(body).not.toContain('data-ui-page-header-eyebrow');
});
