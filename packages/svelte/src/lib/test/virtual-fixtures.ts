// Shared by the virtual DataView tests; excluded from the package.
import { expect, vi } from 'vitest';
import type { render } from 'vitest-browser-svelte';
import { createVirtualizer, type VirtualizerOptions } from '../virtual/virtualizer.js';

/** A rendered host. */
type Screen = Awaited<ReturnType<typeof render>>;

/** The numbers from `first` to `last`, both included. */
export function span(first: number, last: number): number[] {
	return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

/** A virtualizer for rows of 20px that renders nothing beyond the view, above 50 items. */
export function smallVirtualizer(options: Partial<VirtualizerOptions> = {}) {
	return createVirtualizer({ estimateSize: () => 20, overscan: 0, threshold: 50, ...options });
}

/** The list element. */
export function listOf(screen: Screen): HTMLElement {
	return screen.container.querySelector<HTMLElement>('[data-ui-data-view-list]')!;
}

/** The element of an item, if it is rendered. */
export function itemOf(screen: Screen, id: number): HTMLElement | null {
	return listOf(screen).querySelector<HTMLElement>(`[data-key="${id}"]`);
}

/** The ids of the rendered items, in order. */
export function idsOf(screen: Screen): number[] {
	return [...listOf(screen).querySelectorAll<HTMLElement>('[data-ui-data-view-item]')].map((item) =>
		Number(item.dataset.key)
	);
}

/** The height of the rendered spacer at a position, or `undefined` without one. */
export function spacerOf(
	screen: Screen,
	position: 'before' | 'between' | 'after'
): number | undefined {
	return listOf(screen).querySelector<HTMLElement>(`[data-position="${position}"]`)?.offsetHeight;
}

/** The distance from the top of the list to the top of an item. */
export function topOf(screen: Screen, id: number): number {
	return (
		itemOf(screen, id)!.getBoundingClientRect().top - listOf(screen).getBoundingClientRect().top
	);
}

/** Waits until exactly these items are rendered. */
export async function expectIds(screen: Screen, ids: number[]): Promise<void> {
	await vi.waitFor(() => expect(idsOf(screen)).toEqual(ids));
}

/** Scrolls the list and waits until exactly these items are rendered. */
export async function scrollTo(screen: Screen, top: number, ids: number[]): Promise<void> {
	listOf(screen).scrollTop = top;
	await expectIds(screen, ids);
}

/** Lets the browser deliver the sizes of everything mounted so far. */
export async function sizesDelivered(): Promise<void> {
	for (let frame = 0; frame < 3; frame += 1) await new Promise(requestAnimationFrame);
}

/** Whether a virtualizer can be bound, so no view holds it. */
export function isFree(virtualizer: ReturnType<typeof smallVirtualizer>): boolean {
	try {
		virtualizer.bind('list', { keys: [] }).destroy();
	} catch {
		return false;
	}

	return true;
}
