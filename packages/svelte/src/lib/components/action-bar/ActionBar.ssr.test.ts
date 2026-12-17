import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import ActionBarTestHost from './ActionBarTestHost.svelte';

test('the server renders the named region with its placement and no measured size', () => {
	const { body } = render(ActionBarTestHost, { props: { placement: 'overlay' } });

	expect(body).toMatch(/role="region"/);
	expect(body).toContain('aria-label="Bulk actions"');
	expect(body).toContain('data-placement="overlay"');
	expect(body).toContain('data-visible="true"');
	expect(body).not.toContain('--ui-action-bar-size');
	expect(body).not.toContain('inert');
});

test('the server renders nothing for a hidden bar and an inert one when it keeps its space', () => {
	const hidden = render(ActionBarTestHost, { props: { visible: false } }).body;
	const kept = render(ActionBarTestHost, { props: { visible: false, keepSpace: true } }).body;

	expect(hidden).not.toContain('data-ui-action-bar');
	expect(kept).toContain('inert');
	expect(kept).toContain('aria-hidden="true"');
});
