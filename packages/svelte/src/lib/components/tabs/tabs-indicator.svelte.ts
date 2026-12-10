import { observeResize } from '@tosic/uikit-core/attachments';
import type { Attachment } from 'svelte/attachments';

/** The indicator of a tab list: an attachment for its element, and a way to move it at once. */
export type TabsIndicatorController = {
	/** Attach it to the indicator element, a child of the tab list. */
	attach: Attachment<HTMLElement>;
	/**
	 * Remeasures with `data-snap` set until the next frame, so a theme can skip the transition, as
	 * after a reorder.
	 */
	snap(): void;
	/** Remeasures at once, for a change nothing observes, such as tabs leaving their transforms. */
	refresh(): void;
};

/**
 * Keeps an indicator over the selected tab. It measures the tab against the list it sits in,
 * including the list's scroll offset, and writes `--ui-tabs-indicator-x`, `-y`, `-width` and
 * `-height` on the indicator. It remeasures when the list or the selected tab resizes, when the
 * list scrolls, and after `selectedTab`, which is read in an effect, changes. With no selected tab
 * it stays hidden.
 */
export function createTabsIndicator(
	selectedTab: () => HTMLElement | undefined
): TabsIndicatorController {
	let measure: (() => void) | undefined;
	let element: HTMLElement | undefined;

	const attach: Attachment<HTMLElement> = (indicator) => {
		const list = indicator.parentElement;
		if (!list) return;

		let tab: HTMLElement | undefined;
		const set = (name: string, value: number) =>
			indicator.style.setProperty(`--ui-tabs-indicator-${name}`, `${value}px`);

		measure = () => {
			indicator.hidden = !tab;
			if (!tab) return;

			const listBox = list.getBoundingClientRect();
			const tabBox = tab.getBoundingClientRect();

			set('x', tabBox.left - listBox.left - list.clientLeft + list.scrollLeft);
			set('y', tabBox.top - listBox.top - list.clientTop + list.scrollTop);
			set('width', tabBox.width);
			set('height', tabBox.height);
		};
		element = indicator;

		const update = () => measure?.();
		const unobserveList = observeResize(update)(list);
		list.addEventListener('scroll', update, { passive: true });

		$effect(() => {
			tab = selectedTab();
			update();

			return tab ? (observeResize(update)(tab) ?? undefined) : undefined;
		});

		return () => {
			unobserveList?.();
			list.removeEventListener('scroll', update);
			measure = element = undefined;
		};
	};

	return {
		attach,
		snap() {
			const indicator = element;
			if (!indicator) return;

			indicator.setAttribute('data-snap', '');
			measure?.();
			requestAnimationFrame(() => indicator.removeAttribute('data-snap'));
		},
		refresh() {
			measure?.();
		}
	};
}
