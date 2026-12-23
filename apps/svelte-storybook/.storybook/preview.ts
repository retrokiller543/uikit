import type { Preview } from '@storybook/svelte-vite';

import { applyTheme } from '@uikit-apps/storybook-themes';
import { globalTypes, initialGlobals } from '@uikit-apps/storybook-themes/toolbar';
import '@uikit-apps/storybook-themes/preview.css';

const preview: Preview = {
	globalTypes,
	initialGlobals,
	decorators: [
		(Story, context) => {
			// Applied while the decorator runs, so the stylesheet is in place before the story renders.
			applyTheme(context.globals);

			return Story();
		}
	],
	parameters: {
		layout: 'centered',
		backgrounds: { disable: true },
		a11y: { test: 'error' },
		controls: { expanded: true, sort: 'requiredFirst' }
	}
};

export default preview;
