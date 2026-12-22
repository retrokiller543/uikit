import { flushSync, hydrate, unmount } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import { commands } from 'vitest/browser';
import SplitPaneTestHost from './SplitPaneTestHost.svelte';
import { lengthFor, panesOf, pixels, settle } from '../../test/split-pane-fixtures.js';

test('server markup has the right sizes before scripts run, and hydrating shifts nothing', async () => {
	const props = {
		panes: panesOf({ size: 10, min: '90px' }, { size: 60, max: 40 }, 'c'),
		width: lengthFor(3)
	};
	const target = document.createElement('div');
	const warn = vi.spyOn(console, 'warn');
	const error = vi.spyOn(console, 'error');

	target.innerHTML = await commands.renderOnServer(
		'/src/lib/components/split-pane/SplitPaneTestHost.svelte',
		props
	);
	document.body.append(target);
	const before = pixels();
	expect(before).toEqual([90, 120, 90]);

	const component = hydrate(SplitPaneTestHost, { target, props });
	onTestFinished(async () => {
		await unmount(component);
		target.remove();
		vi.restoreAllMocks();
	});

	flushSync();
	expect(pixels()).toEqual(before);
	await settle();

	expect(pixels()).toEqual(before);
	expect(warn).not.toHaveBeenCalled();
	expect(error).not.toHaveBeenCalled();
});
