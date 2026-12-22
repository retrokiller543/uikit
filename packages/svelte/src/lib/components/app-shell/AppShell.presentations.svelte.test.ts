// How each presentation of a dock shows its region, and how areas are shown.
import { expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import {
	box,
	layoutsOf,
	regionElement,
	renderShell,
	shellElement,
	wide,
	type HostLayouts
} from '../../test/app-shell-fixtures.js';
import type { AppShellPresentation } from './types.js';

const [header, sidebar, aside, footer] = wide;

/** The host with the sidebar in this presentation, in the `wide` mode. */
const renderSidebar = (
	presentation: AppShellPresentation,
	more: Parameters<typeof renderShell>[0] = {}
) =>
	renderShell({
		layouts: layoutsOf(wide, [header, { ...sidebar, presentation }, aside, footer]),
		...more
	});

const area = (id: string) => document.querySelector<HTMLElement>(`[data-area="${id}"]`)!;

test('inline takes a track beside the main region', async () => {
	await renderSidebar('inline');

	expect(regionElement('sidebar')).toHaveAttribute('data-presentation', 'inline');
	expect(box('sidebar')).toEqual([0, 40, 100, 260]);
	expect(box('content')).toEqual([100, 40, 220, 230]);
});

test('collapsible is inline while open and takes no room while closed', async () => {
	await renderSidebar('collapsible');

	expect(regionElement('sidebar')).toBeVisible();
	expect(regionElement('sidebar')).toHaveAttribute('data-open');
	expect(box('content')).toEqual([100, 40, 220, 230]);

	await page.getByRole('button', { name: 'Close sidebar' }).click();

	expect(regionElement('sidebar')).not.toBeVisible();
	expect(regionElement('sidebar')).toHaveAttribute('hidden');
	expect(regionElement('sidebar')).not.toHaveAttribute('data-open');
	expect(box('content')).toEqual([0, 40, 320, 230]);
});

test('stack lies over the main region along its edge, above it', async () => {
	await renderSidebar('stack');

	const element = regionElement('sidebar')!;

	expect(element).toHaveAttribute('data-overlay');
	expect(box('content')).toEqual([0, 40, 320, 230]);
	expect(box('sidebar')).toEqual([0, 40, 100, 230]);

	const { left, top } = element.getBoundingClientRect();

	expect(element.contains(document.elementFromPoint(left + 50, top + 100))).toBe(true);
});

test('stack on the top edge takes the dock size as its height', async () => {
	await renderShell({
		layouts: layoutsOf(wide, [
			header,
			{ ...sidebar, edge: 'top', size: '30px', presentation: 'stack' }
		])
	});

	expect(box('content')).toEqual([0, 40, 400, 260]);
	expect(box('sidebar')).toEqual([0, 40, 400, 30]);
});

test.each<[string, number]>([
	['minmax(250px, 300px)', 250],
	['minmax(20px, 50px)', 50],
	['fit-content(40px)', 40]
])('a stacked dock of size %s keeps the region within it', async (size, width) => {
	await renderShell({
		layouts: layoutsOf(wide, [header, { ...sidebar, size, presentation: 'stack' }])
	});

	expect(box('sidebar')[2]).toBe(width);
});

test.each(['1fr', 'minmax(10px, 1fr)'])(
	'a stacked dock of size %s takes the size of its content',
	async (size) => {
		await renderShell({
			layouts: layoutsOf(wide, [header, { ...sidebar, size, presentation: 'stack' }])
		});

		expect(regionElement('sidebar')!.style.inlineSize).toBe('');
		expect(regionElement('sidebar')!.style.maxInlineSize).toBe('');
	}
);

test.each<AppShellPresentation>(['hidden', 'drawer'])(
	'%s keeps the region mounted and hidden, taking no room',
	async (presentation) => {
		await renderSidebar(presentation);

		expect(regionElement('sidebar')).toHaveAttribute('hidden');
		expect(regionElement('sidebar')).not.toBeVisible();
		expect(box('content')).toEqual([0, 40, 320, 230]);
	}
);

test('custom renders the custom snippet with the content and the open controls, inline', async () => {
	await renderSidebar('custom');

	const element = regionElement('sidebar')!;

	expect(element).toHaveAttribute('data-presentation', 'custom');
	expect(element).toHaveTextContent('Custom inline, open Sidebar rail on start, open');
	expect(box('content')).toEqual([100, 40, 220, 230]);

	await page.getByRole('button', { name: 'Custom inline, open' }).click();

	expect(element).toHaveTextContent('Custom inline Sidebar rail on start');
	expect(element).toBeVisible();
});

test('custom with an overlay layout lies over the main region like stack', async () => {
	await renderSidebar('custom', { sidebarLayout: 'overlay' });

	expect(regionElement('sidebar')).toHaveAttribute('data-overlay');
	expect(regionElement('sidebar')).toHaveTextContent(
		'Custom overlay, open Sidebar rail on start, open'
	);
	expect(box('content')).toEqual([0, 40, 320, 230]);
});

test('areas render inline where they are written, with their own markup', async () => {
	await renderShell();

	expect(area('tools').localName).toBe('section');
	expect(area('tools')).toHaveAttribute('data-scroll');
	expect(area('tools')).toHaveAttribute('data-presentation', 'inline');
	expect(area('tools').parentElement).toBe(regionElement('aside'));
	expect(area('notes')).toBeVisible();
	expectContract(shellElement(), 'app-shell', { ignore: ['data-testid'] });
});

test('an area can be hidden or custom, and take a presentation per mode', async () => {
	const narrow: HostLayouts['narrow'] = [aside];
	const screen = await renderShell({ notes: 'hidden' });

	expect(area('notes')).toHaveAttribute('hidden');
	expect(area('notes')).not.toBeVisible();

	await screen.rerender({ notes: 'custom' });

	expect(page.getByTestId('custom-area')).toHaveTextContent('Custom notes in wide Notes');
	expect(page.getByTestId('custom-area').element().contains(area('notes'))).toBe(true);

	await screen.rerender({ layouts: layoutsOf(narrow), notes: { narrow: 'hidden' } });

	expect(area('notes')).toBeVisible();

	await screen.rerender({ mode: 'narrow' });

	expect(area('notes')).not.toBeVisible();
});
