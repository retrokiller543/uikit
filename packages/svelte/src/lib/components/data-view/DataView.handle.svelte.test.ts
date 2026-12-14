import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import DataViewTestHost from './DataViewTestHost.svelte';

test('the handle icon is about one em square with no theme', async () => {
	const screen = await render(DataViewTestHost, { reorderable: true });
	const icon = screen.container.querySelector('[data-ui-data-view-handle] > svg')!;
	const { width, height } = icon.getBoundingClientRect();
	const em = parseFloat(getComputedStyle(icon).fontSize);

	expect(width).toBeCloseTo(em, 0);
	expect(height).toBeCloseTo(em, 0);
});
