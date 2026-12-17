import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import ToolbarTestHost from './ToolbarTestHost.svelte';

test('the server renders the toolbar with one tab stop, skipping disabled and hidden items', () => {
	const { body } = render(ToolbarTestHost, {
		props: {
			items: [
				{ id: 'a', label: 'Alpha', disabled: true },
				{ id: 'b', label: 'Beta' },
				{ id: 'c', label: 'Gamma', hidden: true },
				{ id: 'd', label: 'Delta' }
			]
		}
	});

	expect(body).toMatch(/role="toolbar"[^>]*aria-orientation="horizontal"/);
	expect(body).toContain('aria-label="Edit"');
	expect(body).not.toContain('Gamma');
	expect(body.match(/tabindex="0"/g)).toHaveLength(1);
	expect(body).toMatch(/tabindex="0"(?:(?!<\/button>)[\s\S])*Beta/);
	expect(body).toMatch(/tabindex="-1"(?:(?!<\/button>)[\s\S])*Delta/);
});
