// The app opening a pane while the person has collapsed others.
import { expect, test, vi } from 'vitest';
import {
	collapsedPanes,
	panesOf,
	percentages,
	press,
	renderSplit
} from '../../test/split-pane-fixtures.js';

test('the app opening one of two collapsed panes gives it a share in proportion and writes no sizes', async () => {
	const onsizes = vi.fn();
	const oncollapsedchange = vi.fn();
	const open = { size: 25, collapsible: true };
	const panes = panesOf(open, { size: 50 }, open);
	const screen = await renderSplit({ panes, onsizes, oncollapsedchange });

	await press(0, '{Enter}');
	await press(1, '{Enter}');
	expect(collapsedPanes()).toEqual(['a', 'c']);
	expect(percentages()).toEqual([0, 100, 0]);
	onsizes.mockClear();
	oncollapsedchange.mockClear();

	await screen.rerender({ collapsed: ['c'] });

	expect(collapsedPanes()).toEqual(['c']);
	expect(percentages()).toEqual([33.3, 66.7, 0]);
	expect(onsizes).not.toHaveBeenCalled();
	expect(oncollapsedchange).not.toHaveBeenCalled();
});
