import { flushSync, hydrate, unmount } from 'svelte';
import { expect, onTestFinished, test, vi } from 'vitest';
import { commands } from 'vitest/browser';
import Toaster from './Toaster.svelte';
import { createToaster } from './store.svelte.js';
import { toastElement } from '../../test/toaster-fixtures.js';

declare module 'vitest/browser' {
	interface BrowserCommands {
		/** Renders a component of this package on the server and returns its markup. */
		renderOnServer: (file: string, props: Record<string, unknown>) => Promise<string>;
	}
}

test.each([false, true])('hydrates without a warning (toast already open: %s)', async (early) => {
	const toaster = createToaster();
	const target = document.createElement('div');
	const warn = vi.spyOn(console, 'warn');
	const error = vi.spyOn(console, 'error');

	target.innerHTML = await commands.renderOnServer('/src/lib/components/toast/Toaster.svelte', {});
	document.body.append(target);
	const root = target.querySelector('[data-ui-toaster]');
	const regions = [...target.querySelectorAll('[data-ui-toaster-announcer]')];
	if (early) toaster('Early');

	const component = hydrate(Toaster, { target, props: { toaster } });
	onTestFinished(async () => {
		await unmount(component);
		target.remove();
		vi.restoreAllMocks();
	});
	flushSync();
	toaster('Late');
	flushSync();

	expect(target.querySelector('[data-ui-toaster]')).toBe(root);
	expect([...target.querySelectorAll('[data-ui-toaster-announcer]')]).toEqual(regions);
	expect(toastElement('Late')).toBeDefined();
	if (early) expect(toastElement('Early')).toBeDefined();

	expect(warn).not.toHaveBeenCalled();
	expect(error).not.toHaveBeenCalled();
});
