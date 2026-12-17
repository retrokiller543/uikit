import { observeResize } from '@tosic/uikit-core/attachments';
import type { ActionBarPlacement } from './types.js';

/**
 * Marks `host` and writes the bar's block size on it as `--ui-action-bar-size`, following the bar
 * as it resizes. An overlay bar also marks its parent as the element it is positioned against. The
 * returned function removes the marks and the variable again.
 */
export function reserveRoom(
	bar: HTMLElement,
	host: HTMLElement,
	placement: ActionBarPlacement
): () => void {
	const write = ({ blockSize }: { blockSize: number }) =>
		host.style.setProperty('--ui-action-bar-size', `${blockSize}px`);
	const stop = observeResize(write, { box: 'border-box', immediate: true })(bar);

	const anchor = placement === 'overlay' ? bar.parentElement : null;

	host.setAttribute('data-ui-action-bar-host', placement);
	anchor?.setAttribute('data-ui-action-bar-anchor', '');

	return () => {
		stop?.();
		anchor?.removeAttribute('data-ui-action-bar-anchor');
		host.style.removeProperty('--ui-action-bar-size');
		host.removeAttribute('data-ui-action-bar-host');
	};
}
