// Shared by the AppShell tests; excluded from the package.
import type { ComponentProps } from 'svelte';
import { onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AppShellTestHost from '../components/app-shell/AppShellTestHost.svelte';
import { layoutsOf } from './app-shell-shell.js';

export { layoutsOf, narrow, Shell, wide, type HostLayouts } from './app-shell-shell.js';

/** Every region of the host's shell in reading order, as the `wide` layout places them. */
export const allRegions = ['header', 'sidebar', 'content', 'aside', 'footer'];

/** The props of the test host. */
export type HostProps = ComponentProps<typeof AppShellTestHost>;

/** Renders the host 400px wide and 300px tall in the `wide` mode unless told otherwise. */
export const renderShell = (props: Partial<HostProps> = {}) =>
	render(AppShellTestHost, { layouts: layoutsOf(), mode: 'wide', ...props });

/** The shell's element. */
export const shellElement = () => document.querySelector<HTMLElement>('[data-ui-app-shell]')!;

/** The element of a region, or null when it is not rendered. */
export const regionElement = (region: string) =>
	document.querySelector<HTMLElement>(`[data-ui-app-shell-region][data-region="${region}"]`);

/** The ids of the rendered regions in DOM order. */
export const regionOrder = () =>
	[...shellElement().querySelectorAll<HTMLElement>('[data-ui-app-shell-region]')].map(
		(element) => element.dataset.region
	);

/** A region's box relative to the shell, rounded: `[left, top, width, height]`. */
export function box(region: string): number[] {
	const shell = shellElement().getBoundingClientRect();
	const { left, top, width, height } = regionElement(region)!.getBoundingClientRect();

	return [left - shell.left, top - shell.top, width, height].map(Math.round);
}

/** A media query list whose `matches` the test sets. */
class FakeMediaQueryList extends EventTarget {
	constructor(
		readonly media: string,
		public matches: boolean
	) {
		super();
	}
}

/**
 * Replaces `matchMedia` with lists that match as `matches` says, until the test ends. `set` changes
 * whether a query matches and tells its listeners; `lists` holds every list made.
 */
export function stubMedia(matches: Record<string, boolean>) {
	const lists: FakeMediaQueryList[] = [];

	vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
		const list = new FakeMediaQueryList(query, matches[query] ?? false);

		lists.push(list);

		return list as unknown as MediaQueryList;
	});
	onTestFinished(() => {
		vi.restoreAllMocks();
	});

	return {
		lists,
		set(query: string, value: boolean) {
			for (const list of lists.filter(({ media }) => media === query)) {
				list.matches = value;
				list.dispatchEvent(new Event('change'));
			}
		}
	};
}
