import { flushSync, hydrate, unmount } from 'svelte';
import { afterEach, expect, onTestFinished, test, vi } from 'vitest';
import { commands } from 'vitest/browser';
import DataViewHydrationHost from './DataViewHydrationHost.svelte';

declare module 'vitest/browser' {
	interface BrowserCommands {
		/** Renders a component of this package on the server and returns its markup. */
		renderOnServer: (file: string, props: Record<string, unknown>) => Promise<string>;
	}
}

const initialRect = { width: 330, height: 60 };
const file = '/src/lib/components/data-view/DataViewHydrationHost.svelte';

afterEach(() => vi.restoreAllMocks());

test.each([
	['list', undefined, 60, 5],
	['list', initialRect, 3, 5],
	['grid', undefined, 60, 15],
	['grid', initialRect, 3, 15]
] as const)(
	'hydrating a %s with the initial rect %o goes from %i to %i items without a warning',
	async (layout, rect, served, mounted) => {
		const props = { layout, initialRect: rect };
		const target = document.createElement('div');
		const warn = vi.spyOn(console, 'warn');
		const error = vi.spyOn(console, 'error');
		const items = () => [...target.querySelectorAll('[data-ui-data-view-item]')];

		target.innerHTML = await commands.renderOnServer(file, props);
		document.body.append(target);

		const fromServer = items();
		const component = hydrate(DataViewHydrationHost, { target, props });

		onTestFinished(async () => {
			await unmount(component);
			target.remove();
		});
		expect(items()).toEqual(fromServer);
		flushSync();

		expect(fromServer).toHaveLength(served);
		await vi.waitFor(() => expect(items()).toHaveLength(mounted));
		expect(items().every((item, index) => item === (fromServer[index] ?? item))).toBe(true);
		expect(target.querySelector('[role="list"]')).toHaveAttribute('data-virtual');
		expect(warn).not.toHaveBeenCalled();
		expect(error).not.toHaveBeenCalled();
	}
);
