import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import SplitPane from './SplitPane.svelte';

test('the server writes the sizes and the limits of every pane inline', () => {
	const { body } = render(SplitPane, {
		props: {
			panes: [
				{ id: 'a', label: 'A', min: '200px' },
				{ id: 'b', label: 'B', max: 50 }
			],
			sizes: { a: 30, b: 90 }
		}
	});
	const styles = [...body.matchAll(/style="([^"]*)"/g)].map(([, style]) => style);

	expect(styles[0]).toContain('--ui-split-pane-separators: 1');
	expect(styles[1]).toMatch(/size: 25;.*min: 200px;.*max: none/);
	expect(styles[2]).toMatch(/size: 75;.*min: 0px;.*max: calc\(.*50 \/ 100\)/);
	expect(body).toMatch(/role="separator"[^>]*aria-valuenow="50"/);
});

test('the server writes a collapsed pane with no room, inert, and leaves no gap beside it', () => {
	const { body } = render(SplitPane, {
		props: {
			panes: [
				{ id: 'a', label: 'A', size: 30, min: '200px', collapsible: true },
				{ id: 'b', label: 'B', max: '300px' },
				{ id: 'c', label: 'C', max: 20 }
			],
			collapsed: ['a']
		}
	});
	const [first, second] = [...body.matchAll(/<div[^>]*data-ui-split-pane-pane[^>]*>/g)].map(
		([tag]) => tag
	);

	expect(first).toMatch(/size: 0;.*min: 0px;.*max: 0px/);
	expect(first).toMatch(/ inert/);
	expect(first).toMatch(/data-collapsed/);
	expect(second).toMatch(/size: 50;.*max: max\(300px, .* - calc\(.*20 \/ 100\)\)/);
	expect(second).not.toMatch(/inert|data-collapsed/);
	expect(body).toMatch(/role="separator"[^>]*aria-valuenow="0"/);
});

test('the server throws for a bad step', () => {
	expect(() => render(SplitPane, { props: { panes: [], step: -1 } }).body).toThrow(RangeError);
});
