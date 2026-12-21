import type { SplitPaneOrientation } from './types.js';

/** The pixels the panes share: the root's content box without the separators. */
export function measureRoom(
	root: HTMLElement,
	separators: readonly HTMLElement[],
	orientation: SplitPaneOrientation
): number {
	const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(root);
	const [size, paddings, taken] =
		orientation === 'horizontal'
			? [root.clientWidth, [paddingLeft, paddingRight], separators.map((each) => each.offsetWidth)]
			: [
					root.clientHeight,
					[paddingTop, paddingBottom],
					separators.map((each) => each.offsetHeight)
				];

	return [...paddings.map(parseFloat), ...taken].reduce((left, each) => left - each, size);
}

/** 1, or -1 where the panes run from right to left. */
export function directionSign(separator: Element, orientation: SplitPaneOrientation): number {
	const reversed = orientation === 'horizontal' && getComputedStyle(separator).direction === 'rtl';

	return reversed ? -1 : 1;
}
