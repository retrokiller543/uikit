import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import NavSsrTestHost from './NavSsrTestHost.svelte';

test('renders stable navigation, current state and collapsed groups on the server', () => {
	const { body } = render(NavSsrTestHost);
	const triggerId = body.match(/id="([^"]+-trigger)"/)?.[1];
	const contentId = body.match(/id="([^"]+-content)"/)?.[1];

	expect(body).toContain('<nav aria-label="SSR nav"');
	expect(body).toMatch(/<a href="\/" aria-current="page"/);
	expect(triggerId).toBeTruthy();
	expect(body).toContain('aria-expanded="false"');
	expect(body).toContain(`aria-controls="${contentId}"`);
	expect(body).toContain(`aria-labelledby="${triggerId}"`);
	expect(body).toMatch(/id="[^"]+-content"[^>]* hidden/);
});
