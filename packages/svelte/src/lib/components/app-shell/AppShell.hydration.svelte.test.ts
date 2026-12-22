import { flushSync, hydrate, unmount } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import { commands } from 'vitest/browser';
import AppShellTestHost from './AppShellTestHost.svelte';
import {
	box,
	layoutsOf,
	regionOrder,
	shellElement,
	stubMedia,
	wide,
	type HostLayouts,
	type HostProps
} from '../../test/app-shell-fixtures.js';

const REGIONS = ['header', 'sidebar', 'content', 'aside', 'footer'];
const narrow: HostLayouts['narrow'] = [{ region: 'sidebar', edge: 'top', size: '50px' }];

/** Renders the host on the server, puts the markup in the page and hydrates it. */
async function serverThenHydrate(props: HostProps) {
	const target = document.createElement('div');
	const warn = vi.spyOn(console, 'warn');
	const error = vi.spyOn(console, 'error');

	target.innerHTML = await commands.renderOnServer(
		'/src/lib/components/app-shell/AppShellTestHost.svelte',
		props
	);
	document.body.append(target);

	const before = shellElement().dataset.mode;
	const order = regionOrder();
	const boxes = regionOrder().map((region) => box(region!));
	const component = hydrate(AppShellTestHost, { target, props });

	onTestFinished(async () => {
		await unmount(component);
		target.remove();
	});

	return { before, order, boxes, warn, error };
}

test('server markup is placed before scripts run, and hydrating shifts nothing', async () => {
	stubMedia({});

	const { before, boxes, warn, error } = await serverThenHydrate({ layouts: layoutsOf(wide) });

	expect(before).toBe('narrow');
	expect(boxes).toEqual([
		[0, 0, 400, 40],
		[0, 40, 100, 260],
		[100, 40, 220, 230],
		[320, 40, 80, 260],
		[100, 270, 220, 30]
	]);

	flushSync();

	expect(regionOrder().map((region) => box(region!))).toEqual(boxes);
	expect(regionOrder()).toEqual(REGIONS);
	expect(warn).not.toHaveBeenCalled();
	expect(error).not.toHaveBeenCalled();
});

test('the server renders the initial mode, and once hydrated the shell follows the queries', async () => {
	stubMedia({ '(min-width: 600px)': true });

	const { before, order, warn, error } = await serverThenHydrate({ layouts: layoutsOf(narrow) });

	expect(before).toBe('narrow');
	expect(order).toEqual(['sidebar', 'content']);

	flushSync();

	expect(shellElement()).toHaveAttribute('data-mode', 'wide');
	expect(regionOrder()).toEqual(REGIONS);
	expect(box('content')).toEqual([100, 40, 220, 230]);
	expect(warn).not.toHaveBeenCalled();
	expect(error).not.toHaveBeenCalled();
});
