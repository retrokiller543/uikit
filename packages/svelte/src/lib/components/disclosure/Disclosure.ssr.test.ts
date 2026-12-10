import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import DisclosureSsrTestHost from './DisclosureSsrTestHost.svelte';

test('renders hydration-stable trigger and content relationships on the server', () => {
	const { body } = render(DisclosureSsrTestHost);
	const triggerId = body.match(/id="([^"]+-trigger)"/)?.[1];
	const contentId = body.match(/id="([^"]+-content)"/)?.[1];

	expect(triggerId).toBeTruthy();
	expect(contentId).toBeTruthy();
	expect(body).toContain(`aria-controls="${contentId}"`);
	expect(body).toContain(`aria-labelledby="${triggerId}"`);
	expect(body).toContain('aria-expanded="true"');
	expect(body).toContain('Server content');
});
