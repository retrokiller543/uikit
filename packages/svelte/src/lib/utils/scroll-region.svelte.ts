import type { Attachment } from 'svelte/attachments';
import { observeResize } from '@tosic/uikit-core/attachments';

/**
 * Makes an overflow-scrolling element reachable by keyboard while its content overflows: it
 * becomes a focusable, labelled region (`tabindex="0"`, `role="region"`, `aria-label`) and loses
 * those attributes again when everything fits. The viewport and its first child are both watched,
 * because a capped viewport keeps its size while its content grows. The element's own CSS decides
 * how it scrolls. Internal: not part of the public API.
 */
export function scrollRegion(label: string): Attachment<HTMLElement> {
	return (element) => {
		const sync = () => {
			if (element.scrollHeight > element.clientHeight) {
				element.tabIndex = 0;
				element.setAttribute('role', 'region');
				element.setAttribute('aria-label', label);
			} else {
				element.removeAttribute('tabindex');
				element.removeAttribute('role');
				element.removeAttribute('aria-label');
			}
		};
		const stops = [element, element.firstElementChild].flatMap((target) =>
			target ? [observeResize(sync)(target)] : []
		);

		return () => {
			for (const stop of stops) stop?.();
			element.removeAttribute('tabindex');
			element.removeAttribute('role');
			element.removeAttribute('aria-label');
		};
	};
}
