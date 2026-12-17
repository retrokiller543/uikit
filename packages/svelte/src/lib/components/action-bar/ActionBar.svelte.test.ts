import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ActionBarTestHost from './ActionBarTestHost.svelte';
import { reservedSize } from './action-bar-fixtures.js';

const ignore = ['data-testid'];
const longText = 'Archive the selected rows and move them to the shared folder for review '.repeat(
	4
);

test('renders a named region with its class, within its contract', async () => {
	const screen = await render(ActionBarTestHost);
	const bar = screen.getByRole('region', { name: 'Bulk actions' });

	await expect.element(bar).toHaveClass('custom', { exact: true });
	await expect.element(bar).toHaveAttribute('data-placement', 'sticky');
	await expect.element(bar).toHaveAttribute('data-visible', 'true');
	expectContract(bar.element(), 'action-bar', { ignore });
});

test('a sticky bar sticks to the end of its scroll container with no theme', async () => {
	const screen = await render(ActionBarTestHost);
	const scroller = screen.getByTestId('scroller').element();
	const bar = screen.getByTestId('bar').element();

	expect(getComputedStyle(bar).position).toBe('sticky');
	expect(bar.getBoundingClientRect().bottom).toBeCloseTo(
		scroller.getBoundingClientRect().bottom,
		0
	);
});

test('an overlay bar covers the end of the view and stays put while it scrolls', async () => {
	const screen = await render(ActionBarTestHost, { placement: 'overlay', beside: true });
	const scroller = screen.getByTestId('scroller').element();
	const bar = screen.getByTestId('bar').element();
	const before = bar.getBoundingClientRect().top;

	expect(getComputedStyle(bar).position).toBe('absolute');
	await expect.element(screen.getByTestId('wrapper')).toHaveAttribute('data-ui-action-bar-anchor');
	expect(bar.getBoundingClientRect().bottom).toBeCloseTo(
		scroller.getBoundingClientRect().bottom,
		0
	);
	scroller.scrollTop = scroller.scrollHeight;
	expect(bar.getBoundingClientRect().top).toBe(before);
	expectContract(bar, 'action-bar', { ignore });
	expectContract(screen.getByTestId('wrapper').element(), 'action-bar', {
		part: 'anchor',
		ignore
	});
});

test('writes its size and the host marker on the parent', async () => {
	const screen = await render(ActionBarTestHost);
	const scroller = screen.getByTestId('scroller');
	const height = screen.getByTestId('bar').element().getBoundingClientRect().height;

	await expect.element(scroller).toHaveAttribute('data-ui-action-bar-host', 'sticky');
	await expect.poll(() => reservedSize(scroller.element())).toBe(`${height}px`);
	await expect
		.element(screen.getByTestId('wrapper'))
		.not.toHaveAttribute('data-ui-action-bar-host');
});

test('writes its size and the host marker on a given host instead of the parent', async () => {
	const screen = await render(ActionBarTestHost, { placement: 'overlay', beside: true });
	const wrapper = screen.getByTestId('wrapper');
	const scroller = screen.getByTestId('scroller');
	const height = screen.getByTestId('bar').element().getBoundingClientRect().height;

	await expect.element(scroller).toHaveAttribute('data-ui-action-bar-host', 'overlay');
	await expect.poll(() => reservedSize(scroller.element())).toBe(`${height}px`);
	expectContract(scroller.element(), 'action-bar', { part: 'host', ignore });
	await expect.element(wrapper).not.toHaveAttribute('data-ui-action-bar-host');
	expect(reservedSize(wrapper.element())).toBe('');
});

test('the size follows a wrap that makes the bar taller', async () => {
	const screen = await render(ActionBarTestHost, {
		placement: 'overlay',
		beside: true,
		text: longText,
		width: '900px'
	});
	const scroller = screen.getByTestId('scroller');
	const bar = screen.getByTestId('bar');
	const wide = bar.element().getBoundingClientRect().height;

	await expect.poll(() => reservedSize(scroller.element())).toBe(`${wide}px`);
	await screen.rerender({ width: '200px' });

	const narrow = bar.element().getBoundingClientRect().height;

	expect(narrow).toBeGreaterThan(wide);
	await expect.poll(() => reservedSize(scroller.element())).toBe(`${narrow}px`);
});

test('the last row of a scrolled host is visible above an overlay bar', async () => {
	const screen = await render(ActionBarTestHost, { placement: 'overlay', beside: true });
	const scroller = screen.getByTestId('scroller').element();
	const bar = screen.getByTestId('bar').element();
	const last = screen.getByTestId('row-19').element();

	await expect.poll(() => reservedSize(scroller)).not.toBe('');
	scroller.scrollTop = scroller.scrollHeight;

	expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
		bar.getBoundingClientRect().top + 0.5
	);
	expect(last.getBoundingClientRect().top).toBeGreaterThanOrEqual(
		scroller.getBoundingClientRect().top
	);
	expect(getComputedStyle(scroller).scrollPaddingBlockEnd).toBe(reservedSize(scroller));
});

test('a sticky bar does not add reserved room to its host', async () => {
	const screen = await render(ActionBarTestHost);
	const scroller = screen.getByTestId('scroller');

	await expect.element(scroller).toHaveAttribute('data-ui-action-bar-host', 'sticky');
	expect(getComputedStyle(scroller.element()).paddingBlockEnd).toBe('0px');
});
