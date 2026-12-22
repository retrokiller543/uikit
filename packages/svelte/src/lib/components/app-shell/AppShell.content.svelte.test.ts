// What a region renders at each location.
import { expect, test } from 'vitest';
import { layoutsOf, regionElement, renderShell, wide } from '../../test/app-shell-fixtures.js';

const [header, sidebar, aside, footer] = wide;

const states = () =>
	['header', 'sidebar', 'aside', 'footer'].map((region) => {
		const { edge, orientation, presentation } = regionElement(region)!.dataset;

		return [region, edge, orientation, presentation];
	});

test('each region renders the snippet of its edge and carries the edge and orientation', async () => {
	await renderShell();

	expect(regionElement('header')).toHaveTextContent('Header on top, horizontal, inline');
	expect(regionElement('sidebar')).toHaveTextContent('Sidebar rail on start, open');
	expect(regionElement('aside')).toHaveTextContent('Aside on end Tools Notes');
	expect(states()).toEqual([
		['header', 'top', 'horizontal', 'inline'],
		['sidebar', 'start', 'vertical', 'inline'],
		['aside', 'end', 'vertical', 'inline'],
		['footer', 'bottom', 'horizontal', 'inline']
	]);
});

test('a region on another edge renders that edge snippet, or that of the opposite edge', async () => {
	await renderShell({
		layouts: layoutsOf(wide, [
			{ ...sidebar, edge: 'top' },
			{ ...aside, edge: 'start' },
			header,
			footer
		])
	});

	expect(regionElement('sidebar')).toHaveTextContent('Sidebar bar on top');
	expect(regionElement('sidebar')).toHaveAttribute('data-orientation', 'horizontal');
	expect(regionElement('aside')).toHaveTextContent('Aside on start Tools Notes');
	expect(regionElement('aside')).toHaveAttribute('data-orientation', 'vertical');
});

test('children replaces the edge snippets and receives the state', async () => {
	const screen = await renderShell({ asideChildren: true });

	expect(regionElement('aside')).toHaveTextContent('Aside children end vertical inline wide');

	await screen.rerender({
		layouts: layoutsOf(wide, [{ ...aside, edge: 'start', presentation: 'custom' }])
	});

	expect(regionElement('aside')).toHaveTextContent('Aside children start vertical custom wide');
});

test('the main region receives the mode', async () => {
	await renderShell();

	expect(regionElement('content')!.querySelector('p')).toHaveTextContent('Content in wide');
});
