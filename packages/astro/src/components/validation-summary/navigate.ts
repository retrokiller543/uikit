import type { Attachment } from '@tosic/uikit-core';
import { createErrorNavigator } from '@tosic/uikit-core/attachments';

/**
 * Makes the links of a ValidationSummary scroll to their target and focus its control. A click with a
 * modifier key, and one whose target cannot take focus, stays the browser's.
 */
export const navigateIssues: Attachment<HTMLElement> = (summary) => {
	const navigator = createErrorNavigator();
	const follow = (event: MouseEvent) => {
		const link = (event.target as Element).closest('[data-ui-validation-summary-link]');

		if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

		if (navigator.navigate(decodeURIComponent(link.getAttribute('href')!.slice(1)))) {
			event.preventDefault();
		}
	};

	summary.addEventListener('click', follow);

	return () => summary.removeEventListener('click', follow);
};
