// Layout as state: where Root places the regions, without a theme.
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import {
	box,
	layoutsOf,
	regionElement,
	regionOrder,
	renderShell,
	shellElement,
	wide,
	type HostLayouts
} from '../../test/app-shell-fixtures.js';

const [header, sidebar, aside, footer] = wide;

test('keeps to the contract, and the consumer class goes to its element', async () => {
	await renderShell({
		layouts: layoutsOf(wide, [{ ...header, presentation: 'stack' }, sidebar, aside, footer])
	});

	expectContract(shellElement(), 'app-shell', { ignore: ['data-testid'] });
	expect(shellElement()).toHaveAttribute('data-mode', 'wide');
	expect(regionElement('content')).toHaveClass('mine');
	expect(regionElement('content')!.localName).toBe('main');
	expect(regionElement('sidebar')!.localName).toBe('nav');
	expect(regionElement('content')).toHaveAttribute('data-scroll');
	expect(regionElement('content')).toHaveAttribute('data-main');
	expect(regionElement('content')).not.toHaveAttribute('data-edge');
});

test('places every region with no theme, the earlier dock owning the corners', async () => {
	await renderShell();

	expect(regionOrder()).toEqual(['header', 'sidebar', 'content', 'aside', 'footer']);
	expect(box('header')).toEqual([0, 0, 400, 40]);
	expect(box('sidebar')).toEqual([0, 40, 100, 260]);
	expect(box('content')).toEqual([100, 40, 220, 230]);
	expect(box('aside')).toEqual([320, 40, 80, 260]);
	expect(box('footer')).toEqual([100, 270, 220, 30]);
});

test('a dock earlier in the list takes the corners from a later one', async () => {
	await renderShell({ layouts: layoutsOf(wide, [sidebar, aside, header, footer]) });

	expect(box('sidebar')).toEqual([0, 0, 100, 300]);
	expect(box('aside')).toEqual([320, 0, 80, 300]);
	expect(box('header')).toEqual([100, 0, 220, 40]);
	expect(box('content')).toEqual([100, 40, 220, 230]);
});

test('a region without a size takes its content size', async () => {
	await renderShell({ layouts: layoutsOf(wide, [{ region: 'header', edge: 'top' }]) });

	const [, , , height] = box('header');

	// The paragraph's margins stay inside the region.
	expect(height).toBe(Math.round(regionElement('header')!.scrollHeight));
	expect(height).toBeGreaterThan(0);
	expect(box('content')).toEqual([0, height, 400, 300 - height]);
});

test('a region missing from the layout is not shown, and the main region takes its room', async () => {
	await renderShell({ layouts: layoutsOf(wide, [header, sidebar, footer]) });

	expect(regionElement('aside')).toBeNull();
	expect(document.body).not.toHaveTextContent('Aside');
	expect(box('content')).toEqual([100, 40, 300, 230]);
});

test('ignores docks for unknown regions, for main, on edges not allowed and twice', async () => {
	const stored = [
		{ region: 'gone', edge: 'start', size: '50px' },
		{ region: 'content', edge: 'top', size: '50px' },
		{ region: 'footer', edge: 'start', size: '50px' },
		{ region: 'sidebar', edge: 'start', size: '12rem; color: red' },
		...wide,
		{ region: 'header', edge: 'bottom', size: '50px' }
	] as unknown as HostLayouts['wide'];

	await renderShell({ layouts: layoutsOf(wide, stored) });

	expect(regionOrder()).toEqual(['header', 'sidebar', 'content', 'aside', 'footer']);
	expect(box('content')).toEqual([100, 40, 220, 230]);
});

test('a region docked without its Region in the markup takes no room', async () => {
	await renderShell({ withoutAside: true });

	expect(regionElement('aside')).toBeNull();
	expect(box('content')).toEqual([100, 40, 300, 230]);
});

test('renders the layout of the current mode', async () => {
	const narrow: HostLayouts['narrow'] = [{ region: 'sidebar', edge: 'top', size: '50px' }, footer];

	await renderShell({ layouts: layoutsOf(narrow), mode: 'narrow' });

	expect(shellElement()).toHaveAttribute('data-mode', 'narrow');
	expect(regionOrder()).toEqual(['sidebar', 'content', 'footer']);
	expect(box('sidebar')).toEqual([0, 0, 400, 50]);
	expect(box('content')).toEqual([0, 50, 400, 220]);
});

test('a new layout re-places a region whose content stays mounted', async () => {
	const screen = await renderShell();
	const field = regionElement('sidebar')!.querySelector('input')!;

	await userEvent.type(field, 'kept');
	await screen.rerender({ layouts: layoutsOf(wide, [{ ...sidebar, size: '150px' }, header]) });

	expect(box('sidebar')).toEqual([0, 0, 150, 300]);
	expect(box('content')).toEqual([150, 40, 250, 260]);
	expect(regionElement('sidebar')!.querySelector('input')).toBe(field);
	expect(field).toHaveValue('kept');
});

test('a Region that mounts or unmounts later is placed or leaves its room', async () => {
	const screen = await renderShell({ withoutAside: true });

	await screen.rerender({ withoutAside: false });

	expect(regionOrder()).toEqual(['header', 'sidebar', 'content', 'aside', 'footer']);
	expect(box('aside')).toEqual([320, 40, 80, 260]);
	expect(box('content')).toEqual([100, 40, 220, 230]);

	await screen.rerender({ withoutAside: true });

	expect(regionElement('aside')).toBeNull();
	expect(box('content')).toEqual([100, 40, 300, 230]);
});
