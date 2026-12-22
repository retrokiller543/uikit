// Which mode the shell is in, and so which layout it shows.
import { flushSync } from 'svelte';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AppShellStrictTestHost from './AppShellStrictTestHost.svelte';
import {
	layoutsOf,
	regionOrder,
	renderShell,
	shellElement,
	stubMedia,
	wide,
	type HostLayouts
} from '../../test/app-shell-fixtures.js';

const WIDE = '(min-width: 600px)';
const narrow: HostLayouts['narrow'] = [{ region: 'sidebar', edge: 'top', size: '50px' }];

test('a shell without modes is in the default mode', async () => {
	await render(AppShellStrictTestHost, {});

	expect(shellElement()).toHaveAttribute('data-mode', 'default');
});

test('without a mode the shell follows the media queries once mounted', async () => {
	const media = stubMedia({ [WIDE]: true });

	await renderShell({ layouts: layoutsOf(narrow), mode: undefined });

	expect(shellElement()).toHaveAttribute('data-mode', 'wide');
	expect(regionOrder()).toEqual(['header', 'sidebar', 'content', 'aside', 'footer']);

	media.set(WIDE, false);
	flushSync();

	expect(shellElement()).toHaveAttribute('data-mode', 'narrow');
	expect(regionOrder()).toEqual(['sidebar', 'content']);

	media.set(WIDE, true);
	flushSync();

	expect(shellElement()).toHaveAttribute('data-mode', 'wide');
});

test('without a matching query the shell keeps the initial mode', async () => {
	stubMedia({});

	await renderShell({ layouts: layoutsOf(narrow), mode: undefined });

	expect(shellElement()).toHaveAttribute('data-mode', 'narrow');
});

test("Root's mode wins over the media queries", async () => {
	const media = stubMedia({ [WIDE]: true });
	const screen = await renderShell({ layouts: layoutsOf(narrow), mode: 'narrow' });

	expect(shellElement()).toHaveAttribute('data-mode', 'narrow');

	media.set(WIDE, false);
	await screen.rerender({ mode: 'wide' });

	expect(shellElement()).toHaveAttribute('data-mode', 'wide');
	expect(regionOrder()).toEqual(['header', 'sidebar', 'content', 'aside', 'footer']);
});

test('stops following the media queries when unmounted', async () => {
	const media = stubMedia({ [WIDE]: true });
	const screen = await renderShell({ layouts: layoutsOf(wide), mode: undefined });
	const removed = vi.spyOn(media.lists[0], 'removeEventListener');

	await screen.unmount();

	expect(removed).toHaveBeenCalledWith('change', expect.any(Function));
});
