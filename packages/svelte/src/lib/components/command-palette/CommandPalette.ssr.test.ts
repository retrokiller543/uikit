import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import CommandPaletteTestHost from './CommandPaletteTestHost.svelte';

test('the server renders the closed dialog with its field, grouped options and the status region', () => {
	const { body } = render(CommandPaletteTestHost);

	expect(body).toContain('data-ui-command-palette');
	expect(body).toContain('role="combobox"');
	expect(body).toContain('role="listbox"');
	expect(body).toContain('Open settings');
	expect(body).toMatch(/role="group"[^>]*aria-labelledby="[^"]+"/);
	expect(body).toMatch(/role="status"[^>]*aria-live="polite"/);
	expect(body.match(/role="option"/g)).toHaveLength(5);
});
