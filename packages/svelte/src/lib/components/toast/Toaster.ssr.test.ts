import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import Toaster from './Toaster.svelte';

test('the server renders the empty toaster with its live regions', () => {
	const { body } = render(Toaster, { props: { position: 'top-center', class: 'mine' } });

	expect(body).toContain('data-position="top-center"');
	expect(body).toContain('data-layout="stack"');
	expect(body).toContain('aria-label="Notifications"');
	expect(body).toContain('class="mine"');
	expect(body.match(/data-ui-toaster-announcer/g)).toHaveLength(2);
	expect(body).not.toContain('popover');
	expect(body).not.toContain('<li');
});
