import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ActionBarTestHost from './ActionBarTestHost.svelte';
import { reservedSize } from './action-bar-fixtures.js';

const ignore = ['data-testid'];

test('a hidden bar is removed and leaves no room or marker on its host', async () => {
	const screen = await render(ActionBarTestHost, {
		placement: 'overlay',
		beside: true,
		visible: false
	});
	const scroller = screen.getByTestId('scroller');

	await expect.element(screen.getByTestId('bar')).not.toBeInTheDocument();
	await expect.element(scroller).not.toHaveAttribute('data-ui-action-bar-host');
	expect(reservedSize(scroller.element())).toBe('');
	expect(getComputedStyle(scroller.element()).paddingBlockEnd).toBe('0px');
});

test('showing and hiding the bar writes and clears the room', async () => {
	const screen = await render(ActionBarTestHost, {
		placement: 'overlay',
		beside: true,
		visible: true
	});
	const scroller = screen.getByTestId('scroller');

	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');
	await screen.rerender({ visible: false });
	await expect.element(screen.getByTestId('bar')).not.toBeInTheDocument();
	expect(reservedSize(scroller.element())).toBe('');
	await screen.rerender({ visible: true });
	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');
});

test('a hidden bar with keepSpace stays rendered, inert and aria-hidden, and its room stays', async () => {
	const screen = await render(ActionBarTestHost, {
		placement: 'overlay',
		beside: true,
		keepSpace: true
	});
	const scroller = screen.getByTestId('scroller');
	const bar = screen.getByTestId('bar');

	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');

	const reserved = reservedSize(scroller.element());

	await screen.rerender({ visible: false });
	await expect.element(bar).toHaveAttribute('inert');
	await expect.element(bar).toHaveAttribute('aria-hidden', 'true');
	await expect.element(bar).toHaveAttribute('data-visible', 'false');
	expect(getComputedStyle(bar.element()).visibility).toBe('hidden');
	expect(reservedSize(scroller.element())).toBe(reserved);
	expect(getComputedStyle(scroller.element()).paddingBlockEnd).toBe(reserved);
	expectContract(bar.element(), 'action-bar', { ignore });
});

test('a visible bar is neither inert nor aria-hidden', async () => {
	const screen = await render(ActionBarTestHost, { keepSpace: true });
	const bar = screen.getByTestId('bar');

	await expect.element(bar).not.toHaveAttribute('inert');
	await expect.element(bar).not.toHaveAttribute('aria-hidden');
});

test('unmounting the bar removes the variable and both markers', async () => {
	const screen = await render(ActionBarTestHost, { placement: 'overlay', beside: true });
	const scroller = screen.getByTestId('scroller');
	const wrapper = screen.getByTestId('wrapper');

	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');
	await expect.element(wrapper).toHaveAttribute('data-ui-action-bar-anchor');
	await screen.rerender({ show: false });
	await expect.element(scroller).not.toHaveAttribute('data-ui-action-bar-host');
	await expect.element(wrapper).not.toHaveAttribute('data-ui-action-bar-anchor');
	expect(reservedSize(scroller.element())).toBe('');
});

test('unmounting a sticky bar cleans up its parent', async () => {
	const screen = await render(ActionBarTestHost);
	const scroller = screen.getByTestId('scroller');

	await expect.poll(() => reservedSize(scroller.element())).not.toBe('');
	await screen.rerender({ show: false });
	await expect.element(scroller).not.toHaveAttribute('data-ui-action-bar-host');
	expect(reservedSize(scroller.element())).toBe('');
});
