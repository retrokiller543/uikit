import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import BreadcrumbsSsrTestHost from './BreadcrumbsSsrTestHost.svelte';

test('renders stable navigation semantics and current ownership on the server', () => {
	const { body } = render(BreadcrumbsSsrTestHost);

	expect(body).toContain('<nav aria-label="Server breadcrumb"');
	expect(body).toMatch(/<ol(?:\s[^>]*)?>/);
	expect(body).toContain('<li data-ui-breadcrumbs-item');
	expect(body).toMatch(/<a href="\/reports" aria-current="page"[^>]*>.*Reports.*<\/a>/);
	expect(body).toContain('<a href="/reports/annual"');
	expect(body).toContain('aria-hidden="true" data-ui-breadcrumbs-separator');
	expect(body.match(/aria-current="page"/g)).toHaveLength(1);
});
