import { flushSync, hydrate, unmount } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import { commands } from 'vitest/browser';
import SplitPaneTestHost from './SplitPaneTestHost.svelte';
import {
	lengthFor,
	panesOf,
	pixels,
	settle,
	type HostProps
} from '../../test/split-pane-fixtures.js';

test.each<[string, Partial<HostProps>, number[]]>([
	[
		'open panes',
		{ panes: panesOf({ size: 10, min: '90px' }, { size: 60, max: 40 }, 'c') },
		[90, 120, 90]
	],
	[
		'a collapsed pane',
		{
			panes: panesOf({ min: '90px', collapsible: true }, { size: 25, max: '60px' }, { max: 40 }),
			collapsed: ['a']
		},
		[0, 120, 180]
	]
])(
	'server markup is right before scripts run, and hydrating shifts nothing: %s',
	async (_name, given, sizes) => {
		const props = { panes: [], ...given, width: lengthFor(3) };
		const target = document.createElement('div');
		const warn = vi.spyOn(console, 'warn');
		const error = vi.spyOn(console, 'error');

		target.innerHTML = await commands.renderOnServer(
			'/src/lib/components/split-pane/SplitPaneTestHost.svelte',
			props
		);
		document.body.append(target);
		const before = pixels();
		expect(before).toEqual(sizes);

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
	}
);
