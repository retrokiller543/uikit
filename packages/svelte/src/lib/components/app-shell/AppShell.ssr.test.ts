import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import AppShellTestHost from './AppShellTestHost.svelte';
import { layoutsOf, wide, type HostLayouts } from '../../test/app-shell-shell.js';

const [header, sidebar, aside, footer] = wide;

/** The opening tag of each region in the markup, by region id, in order. */
const regionTags = (body: string) =>
	[...body.matchAll(/<\w+ [^>]*data-ui-app-shell-region[^>]*>/g)].map(([tag]) => [
		/data-region="([^"]*)"/.exec(tag)![1],
		tag
	]);

test('the server writes the grid and the place of every region', () => {
	const { body } = render(AppShellTestHost, { props: { layouts: layoutsOf(), mode: 'wide' } });
	const tags = Object.fromEntries(regionTags(body));

	expect(body).toMatch(
		/<div style="block-size: 100%; grid-template-columns: 100px minmax\(0, 1fr\) 80px; grid-template-rows: 40px minmax\(0, 1fr\) 30px;"[^>]*data-ui-app-shell/
	);
	expect(regionTags(body).map(([region]) => region)).toEqual([
		'header',
		'sidebar',
		'content',
		'aside',
		'footer'
	]);
	expect(tags.header).toMatch(/^<header .*style="grid-area: 1 \/ 1 \/ 2 \/ 4;"/);
	expect(tags.sidebar).toMatch(/^<nav .*style="grid-area: 2 \/ 1 \/ 4 \/ 2;"/);
	expect(tags.content).toMatch(/^<main .*style="grid-area: 2 \/ 2 \/ 3 \/ 3;"/);
	expect(tags.aside).toMatch(/^<aside .*style="grid-area: 2 \/ 3 \/ 4 \/ 4;"/);
	expect(tags.footer).toMatch(/^<footer .*style="grid-area: 3 \/ 2 \/ 4 \/ 3;"/);
});

test('the server renders the initial mode, hides closed regions and leaves out undocked ones', () => {
	const narrow: HostLayouts['narrow'] = [
		{ ...sidebar, presentation: 'hidden' },
		{ ...aside, presentation: 'stack' },
		footer
	];
	const { body } = render(AppShellTestHost, { props: { layouts: layoutsOf(narrow, [header]) } });
	const tags = Object.fromEntries(regionTags(body));

	expect(body).toMatch(/data-ui-app-shell="true" data-mode="narrow"/);
	expect(Object.keys(tags)).toEqual(['sidebar', 'content', 'aside', 'footer']);
	expect(tags.sidebar).toMatch(/ hidden="?"?[ >]/);
	expect(tags.sidebar).not.toMatch(/grid-area/);
	expect(tags.aside).toMatch(/data-overlay/);
	expect(tags.aside).toContain('grid-area: 1 / 1 / 2 / 2;');
	expect(tags.aside).toContain('inline-size: 80px;');
	expect(body).toContain(
		'grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) 30px;'
	);
});
