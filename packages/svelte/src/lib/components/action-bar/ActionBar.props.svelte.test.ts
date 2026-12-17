import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ActionBarTestHost from './ActionBarTestHost.svelte';
import { reservedSize } from './action-bar-fixtures.js';

test('moving the bar to another host clears the old one and marks the new one', async () => {
	const screen = await render(ActionBarTestHost, { placement: 'overlay', beside: true });
	const scroller = screen.getByTestId('scroller');
	const other = screen.getByTestId('other');

	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');
	await screen.rerender({ swapHost: true });
	await expect.element(other).toHaveAttribute('data-ui-action-bar-host', 'overlay');
	await expect.poll(() => reservedSize(other.element())).not.toBe('');
	await expect.element(scroller).not.toHaveAttribute('data-ui-action-bar-host');
	expect(reservedSize(scroller.element())).toBe('');
});

test('switching the placement updates the host marker, the anchor and the reserved room', async () => {
	const screen = await render(ActionBarTestHost, { placement: 'sticky', beside: true });
	const scroller = screen.getByTestId('scroller');
	const wrapper = screen.getByTestId('wrapper');
	const bar = screen.getByTestId('bar');

	await expect.element(scroller).toHaveAttribute('data-ui-action-bar-host', 'sticky');
	await expect.element(wrapper).not.toHaveAttribute('data-ui-action-bar-anchor');
	expect(getComputedStyle(scroller.element()).paddingBlockEnd).toBe('0px');

	await screen.rerender({ placement: 'overlay' });
	await expect.element(bar).toHaveAttribute('data-placement', 'overlay');
	await expect.element(scroller).toHaveAttribute('data-ui-action-bar-host', 'overlay');
	await expect.element(wrapper).toHaveAttribute('data-ui-action-bar-anchor');
	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');
	expect(getComputedStyle(scroller.element()).paddingBlockEnd).toBe(
		reservedSize(scroller.element())
	);

	await screen.rerender({ placement: 'sticky' });
	await expect.element(bar).toHaveAttribute('data-placement', 'sticky');
	await expect.element(scroller).toHaveAttribute('data-ui-action-bar-host', 'sticky');
	await expect.element(wrapper).not.toHaveAttribute('data-ui-action-bar-anchor');
	expect(getComputedStyle(scroller.element()).paddingBlockEnd).toBe('0px');
	expect(reservedSize(scroller.element())).not.toBe('');
});
