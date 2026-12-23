import type { Attachment } from '@tosic/uikit-core';
import { createErrorNavigator } from '@tosic/uikit-core/attachments';

/** Makes the links of a ValidationSummary scroll to their target and focus its control. */
export const navigateIssues: Attachment<HTMLElement> = (summary) => {
	const navigator = createErrorNavigator();
	const follow = (event: MouseEvent) => {
		const link = (event.target as Element).closest('[data-ui-validation-summary-link]');

		if (!link) return;

		event.preventDefault();
		navigator.navigate(decodeURIComponent(link.getAttribute('href')!.slice(1)));
	};

	summary.addEventListener('click', follow);

	return () => summary.removeEventListener('click', follow);
};
